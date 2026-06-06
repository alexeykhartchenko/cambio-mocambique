import { useState } from 'react';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { useAuth } from '../contexts/AuthContext';
import { exchangeRateService, CURRENCIES, formatCurrency, parseCurrency } from '../services/exchangeRateService';
import {
  Plus,
  Edit2,
  Trash2,
  X,
  TrendingUp,
  Search,
  ArrowUpDown
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import toast from 'react-hot-toast';

const ExchangeRates = () => {
  const { rates, loading, addManualRate, reloadRates } = useExchangeRates();
  const { userProfile, isOperator } = useAuth();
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

    const result = await addManualRate(
      'MZN',
      formData.targetCurrency,
      buyRateValue,
      sellRateValue
    );

    if (result.success) {
      closeAddModal();
    }
  };

  const handleEditRate = async (e) => {
    e.preventDefault();
    
    const buyRateValue = parseCurrency(formData.buyRate);
    const sellRateValue = parseCurrency(formData.sellRate);
    
    if (buyRateValue <= 0 || sellRateValue <= 0) {
      toast.error('As taxas devem ser maiores que zero');
      return;
    }

    const result = await exchangeRateService.updateRate(
      selectedRate.id,
      {
        buy_rate: buyRateValue,
        sell_rate: sellRateValue
      },
      userProfile.uid
    );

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
    if (!window.confirm('Tem certeza que deseja desativar esta taxa?')) {
      return;
    }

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
      sellRate: formatCurrency(rate.sell_rate)
    });
    setShowEditModal(true);
  };

  const availableCurrencies = CURRENCIES.filter(
    c => c.code !== 'MZN' && !rates.some(r => r.target_currency === c.code)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Taxas de Câmbio</h1>
          <p className="text-gray-600 mt-1">Gerencie as taxas de câmbio do sistema</p>
        </div>
        {isOperator && (
          <button
            onClick={openAddModal}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="mr-2 h-5 w-5" />
            Nova Taxa
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar moeda..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <ArrowUpDown className="h-4 w-4" />
            <span>{filteredRates.length} moedas</span>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredRates.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Moeda</th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    <span className="inline-flex items-center gap-1">
                      <span className="text-green-600">↑</span> Compra (MZN)
                    </span>
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                    <span className="inline-flex items-center gap-1">
                      <span className="text-red-600">↓</span> Venda (MZN)
                    </span>
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Spread</th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">Data</th>
                  {isOperator && (
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Ações</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((rate) => {
                  const currency = getCurrencyInfo(rate.target_currency);
                  const spread = rate.sell_rate && rate.buy_rate 
                    ? ((rate.sell_rate - rate.buy_rate) / rate.buy_rate * 100).toFixed(2)
                    : '0.00';
                  
                  return (
                    <tr key={rate.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{currency.flag}</span>
                          <div>
                            <div className="font-semibold text-gray-900">{rate.target_currency}</div>
                            <div className="text-xs text-gray-500">{currency.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-lg font-bold text-green-600">
                          {formatCurrency(rate.buy_rate)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <span className="text-lg font-bold text-red-600">
                          {formatCurrency(rate.sell_rate)}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          parseFloat(spread) > 5 
                            ? 'bg-red-100 text-red-800' 
                            : parseFloat(spread) > 2 
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {spread}%
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center text-sm text-gray-600">
                        {rate.effective_date ? format(new Date(rate.effective_date), 'dd/MM/yyyy', { locale: pt }) : '-'}
                      </td>
                      {isOperator && (
                        <td className="py-4 px-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditModal(rate)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                              title="Editar"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeactivateRate(rate.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Desativar"
                            >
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
          <div className="text-center py-12">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'Nenhuma moeda encontrada para sua busca' : 'Nenhuma taxa de câmbio cadastrada'}
            </p>
            {isOperator && !searchTerm && (
              <button
                onClick={openAddModal}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="mr-2 h-5 w-5" />
                Adicionar Primeira Taxa
              </button>
            )}
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Nova Taxa de Câmbio</h2>
              <button
                onClick={closeAddModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddRate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moeda Base
                </label>
                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                  <span className="text-2xl">🇲🇿</span>
                  <div>
                    <div className="font-semibold text-gray-900">MZN</div>
                    <div className="text-xs text-gray-500">Metical Moçambicano</div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moeda Destino *
                </label>
                <select
                  value={formData.targetCurrency}
                  onChange={(e) => setFormData({ ...formData, targetCurrency: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="text-green-600">↑</span> Taxa de Compra *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.buyRate}
                      onChange={(e) => handleRateChange('buyRate', e.target.value)}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                      MZN
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Digite apenas números (ex: 2450 = 24,50)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="text-red-600">↓</span> Taxa de Venda *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.sellRate}
                      onChange={(e) => handleRateChange('sellRate', e.target.value)}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                      MZN
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Digite apenas números (ex: 2500 = 25,00)</p>
                </div>
              </div>

              {formData.buyRate && formData.sellRate && parseCurrency(formData.buyRate) > 0 && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Spread:</strong> {((parseCurrency(formData.sellRate) - parseCurrency(formData.buyRate)) / parseCurrency(formData.buyRate) * 100).toFixed(2)}%
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedRate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Editar Taxa</h2>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleEditRate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Par de Moedas
                </label>
                <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                  <span className="text-2xl">🇲🇿</span>
                  <ArrowUpDown className="h-4 w-4 text-gray-400" />
                  <span className="text-2xl">{getCurrencyInfo(selectedRate.target_currency).flag}</span>
                  <div>
                    <div className="font-semibold text-gray-900">MZN / {selectedRate.target_currency}</div>
                    <div className="text-xs text-gray-500">{getCurrencyInfo(selectedRate.target_currency).name}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="text-green-600">↑</span> Taxa de Compra
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.buyRate}
                      onChange={(e) => handleRateChange('buyRate', e.target.value)}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                      MZN
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="text-red-600">↓</span> Taxa de Venda
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.sellRate}
                      onChange={(e) => handleRateChange('sellRate', e.target.value)}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
                      MZN
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExchangeRates;
