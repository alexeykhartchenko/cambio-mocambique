import { useState } from 'react';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { useAuth } from '../contexts/AuthContext';
import { exchangeRateService, CURRENCIES, formatCurrency, parseCurrency } from '../services/exchangeRateService';
import {
  Plus, Edit2, Trash2, X, TrendingUp, Search, ArrowUpDown, ArrowRight
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import toast from 'react-hot-toast';

const ExchangeRates = () => {
  const { rates, loading, addManualRate, reloadRates } = useExchangeRates();
  const { userProfile, isAdmin } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    targetCurrency: '',
    buyRate: '',
    sellRate: ''
  });

  const getCurrencyInfo = (code) => {
    return CURRENCIES.find(c => c.code === code) || { code, name: code, flag: '🏳️' };
  };

  const filteredRates = rates.filter(rate => {
    if (!searchTerm) return true;
    const currency = getCurrencyInfo(rate.target_currency);
    const search = searchTerm.toLowerCase();
    return (
      rate.target_currency.toLowerCase().includes(search) ||
      currency.name.toLowerCase().includes(search)
    );
  });

  const handleAddRate = async (e) => {
    e.preventDefault();
    const buyRateValue = parseCurrency(formData.buyRate);
    const sellRateValue = parseCurrency(formData.sellRate);
    if (buyRateValue <= 0 || sellRateValue <= 0) {
      toast.error('As taxas devem ser maiores que zero');
      return;
    }
    const result = await addManualRate('MZN', formData.targetCurrency, buyRateValue, sellRateValue);
    if (result.success) closeAddModal();
  };

  const handleEditRate = async (e) => {
    e.preventDefault();
    const buyRateValue = parseCurrency(formData.buyRate);
    const sellRateValue = parseCurrency(formData.sellRate);
    if (buyRateValue <= 0 || sellRateValue <= 0) {
      toast.error('As taxas devem ser maiores que zero');
      return;
    }
    const result = await exchangeRateService.updateRate(selectedRate.id, { buy_rate: buyRateValue, sell_rate: sellRateValue }, userProfile.uid);
    if (result.success) {
      toast.success('Taxa atualizada com sucesso');
      setShowEditModal(false);
      setSelectedRate(null);
      setFormData({ targetCurrency: '', buyRate: '', sellRate: '' });
      await reloadRates();
    } else {
      toast.error('Erro ao atualizar taxa: ' + result.error);
    }
  };

  const handleDeactivateRate = async (rateId) => {
    if (!window.confirm('Tem certeza que deseja desativar esta taxa?')) return;
    const result = await exchangeRateService.deactivateRate(rateId);
    if (result.success) {
      toast.success('Taxa desativada com sucesso');
      await reloadRates();
    } else {
      toast.error('Erro ao desativar taxa');
    }
  };

  const handleRateChange = (field, value) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (!numbers) {
      setFormData({ ...formData, [field]: '' });
      return;
    }
    const numValue = parseInt(numbers, 10);
    const integerPart = Math.floor(numValue / 100);
    const decimalPart = numValue % 100;
    const formatted = `${integerPart},${decimalPart.toString().padStart(2, '0')}`;
    setFormData({ ...formData, [field]: formatted });
  };

  const openAddModal = () => {
    setFormData({ targetCurrency: '', buyRate: '', sellRate: '' });
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    setFormData({ targetCurrency: '', buyRate: '', sellRate: '' });
    setShowAddModal(false);
  };

  const openEditModal = (rate) => {
    setSelectedRate(rate);
    setFormData({
      targetCurrency: rate.target_currency,
      buyRate: formatCurrency(rate.buy_rate),
      sellRate: formatCurrency(rate.sell_rate),
    });
    setShowEditModal(true);
  };

  const availableCurrencies = CURRENCIES.filter(
    c => c.code !== 'MZN' && !rates.some(r => r.target_currency === c.code)
  );

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Taxas de Câmbio</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gerencie as taxas de câmbio do sistema</p>
        </div>
        {isAdmin && (
          <button onClick={openAddModal} className="btn-gold mt-4 sm:mt-0">
            <Plus className="h-5 w-5" />
            Nova Taxa
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
        <div className="border-b border-gray-200/80 p-5 dark:border-gray-800/50">
          <div className="flex items-center gap-4">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar moeda..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-11"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-gray-50/80 px-3 py-2 text-sm text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
              <ArrowUpDown className="h-4 w-4" />
              <span className="font-medium">{filteredRates.length}</span>
              <span className="hidden sm:inline">moedas</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
              <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-gray-200 border-t-amber-500 dark:border-gray-700" />
              <span className="text-sm font-medium">Carregando...</span>
            </div>
          </div>
        ) : filteredRates.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/80 dark:border-gray-800/50">
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Moeda</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    <span className="text-emerald-600">↑</span> Compra (MZN)
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                    <span className="text-red-600">↓</span> Venda (MZN)
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Spread</th>
                  <th className="whitespace-nowrap px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Data</th>
                  {isAdmin && <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((rate, idx) => {
                  const currency = getCurrencyInfo(rate.target_currency);
                  const spread = rate.sell_rate && rate.buy_rate
                    ? ((rate.sell_rate - rate.buy_rate) / rate.buy_rate * 100).toFixed(2)
                    : '0.00';
                  return (
                    <tr key={rate.id} className={`border-b border-gray-100 transition-colors duration-150 hover:bg-gray-50/80 dark:border-gray-800 dark:hover:bg-gray-800/40 ${idx % 2 === 0 ? 'bg-white/40 dark:bg-gray-900/40' : 'bg-white/20 dark:bg-gray-900/20'}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-lg dark:bg-gray-800">{currency.flag}</span>
                          <div>
                            <div className="font-bold text-gray-900 dark:text-white">{rate.target_currency}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{currency.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(rate.buy_rate)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-lg font-bold text-red-600 dark:text-red-400">
                          {formatCurrency(rate.sell_rate)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          parseFloat(spread) > 5 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : parseFloat(spread) > 2 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                        }`}>
                          {spread}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-sm text-gray-600 dark:text-gray-400">
                        {rate.effective_date ? format(new Date(rate.effective_date), 'dd/MM/yyyy', { locale: pt }) : '-'}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <button onClick={() => openEditModal(rate)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800" title="Editar">
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleDeactivateRate(rate.id)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-red-400 dark:hover:bg-red-900/20" title="Desativar">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
              <TrendingUp className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {searchTerm ? 'Nenhuma moeda encontrada' : 'Nenhuma taxa de câmbio cadastrada'}
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm ? 'Tente ajustar os termos da busca.' : 'Adicione a primeira taxa para começar.'}
            </p>
            {isAdmin && !searchTerm && (
              <button onClick={openAddModal} className="btn-gold mt-6">
                <Plus className="h-5 w-5" />
                Adicionar Primeira Taxa
              </button>
            )}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" onClick={closeAddModal}>
          <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Nova Taxa de Câmbio</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Adicione um novo par de moedas</p>
              </div>
              <button onClick={closeAddModal} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddRate}>
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Moeda Base</label>
                  <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-200/80 text-lg dark:bg-gray-700">🇲🇿</span>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">MZN</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">Metical Moçambicano</div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Moeda Destino <span className="text-red-500">*</span></label>
                  <select
                    value={formData.targetCurrency}
                    onChange={(e) => setFormData({ ...formData, targetCurrency: e.target.value })}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100"
                    required
                  >
                    <option value="">Selecione uma moeda</option>
                    {availableCurrencies.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.flag} {currency.code} - {currency.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      <span className="text-emerald-600">↑</span> Taxa de Compra <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.buyRate}
                        onChange={(e) => handleRateChange('buyRate', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-12 text-sm text-gray-900 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:placeholder-gray-500"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">MZN</span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      <span className="text-red-600">↓</span> Taxa de Venda <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.sellRate}
                        onChange={(e) => handleRateChange('sellRate', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-12 text-sm text-gray-900 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:placeholder-gray-500"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">MZN</span>
                    </div>
                  </div>
                </div>

                {formData.buyRate && formData.sellRate && parseCurrency(formData.buyRate) > 0 && (
                  <div className="animate-fade-in rounded-xl bg-blue-50/80 p-3 dark:bg-blue-900/20">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                      <span className="font-semibold">Spread:</span> {((parseCurrency(formData.sellRate) - parseCurrency(formData.buyRate)) / parseCurrency(formData.buyRate) * 100).toFixed(2)}%
                    </p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button type="button" onClick={closeAddModal} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" className="btn-primary flex-1">Adicionar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedRate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" onClick={() => setShowEditModal(false)}>
          <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Editar Taxa</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Actualize os valores da taxa</p>
              </div>
              <button onClick={() => setShowEditModal(false)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleEditRate}>
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Par de Moedas</label>
                  <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-700 dark:bg-gray-800/50">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-200/80 text-lg dark:bg-gray-700">🇲🇿</span>
                    <ArrowRight className="h-4 w-4 text-gray-400" />
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-200/80 text-lg dark:bg-gray-700">{getCurrencyInfo(selectedRate.target_currency).flag}</span>
                    <div>
                      <div className="font-bold text-gray-900 dark:text-white">MZN / {selectedRate.target_currency}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{getCurrencyInfo(selectedRate.target_currency).name}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      <span className="text-emerald-600">↑</span> Taxa de Compra
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.buyRate}
                        onChange={(e) => handleRateChange('buyRate', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-12 text-sm text-gray-900 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:placeholder-gray-500"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">MZN</span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      <span className="text-red-600">↓</span> Taxa de Venda
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.sellRate}
                        onChange={(e) => handleRateChange('sellRate', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 pr-12 text-sm text-gray-900 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:placeholder-gray-500"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-400">MZN</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" className="btn-primary flex-1">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExchangeRates;
