import { useState, useEffect } from 'react';
import { useExchangeRates } from '../../contexts/ExchangeRateContext';
import { useAuth } from '../../contexts/AuthContext';
import { exchangeRateService } from '../../services/exchangeRateService';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  X,
  TrendingUp,
  Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import toast from 'react-hot-toast';

const ExchangeRates = () => {
  const { rates, loading, addManualRate, fetchAndUpdateFromAPI } = useExchangeRates();
  const { userProfile, isOperator } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);
  const [filter, setFilter] = useState('all');
  const [formData, setFormData] = useState({
    baseCurrency: 'MZN',
    targetCurrency: '',
    rate: ''
  });

  const currencies = [
    { code: 'USD', name: 'Dólar Americano' },
    { code: 'ZAR', name: 'Rand Sul-Africano' },
    { code: 'EUR', name: 'Euro' },
    { code: 'BRL', name: 'Real Brasileiro' },
    { code: 'GBP', name: 'Libra Esterlina' },
    { code: 'AOA', name: 'Kwanza Angolano' },
    { code: 'ZMW', name: 'Kwacha Zambiano' },
    { code: 'TZS', name: 'Shilling Tanzaniano' },
    { code: 'MWK', name: 'Kwacha Malawiano' },
    { code: 'NAD', name: 'Dólar Namibiano' },
    { code: 'BWP', name: 'Pula de Botswana' }
  ];

  const filteredRates = filter === 'all'
    ? rates
    : filter === 'api'
    ? rates.filter(r => r.source === 'api')
    : rates.filter(r => r.source === 'manual');

  const handleAddRate = async (e) => {
    e.preventDefault();
    const result = await addManualRate(
      formData.baseCurrency,
      formData.targetCurrency,
      formData.rate
    );

    if (result.success) {
      setShowAddModal(false);
      setFormData({ baseCurrency: 'MZN', targetCurrency: '', rate: '' });
    }
  };

  const handleEditRate = async (e) => {
    e.preventDefault();
    const result = await exchangeRateService.updateRate(
      selectedRate.id,
      { rate: parseFloat(formData.rate) },
      userProfile.uid
    );

    if (result.success) {
      toast.success('Taxa atualizada com sucesso');
      setShowEditModal(false);
      setSelectedRate(null);
      setFormData({ baseCurrency: 'MZN', targetCurrency: '', rate: '' });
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
    } else {
      toast.error('Erro ao desativar taxa');
    }
  };

  const openEditModal = (rate) => {
    setSelectedRate(rate);
    setFormData({
      baseCurrency: rate.base_currency,
      targetCurrency: rate.target_currency,
      rate: rate.rate.toString()
    });
    setShowEditModal(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Taxas de Câmbio</h1>
          <p className="text-gray-600 mt-1">Gerencie as taxas de câmbio do sistema</p>
        </div>
        {isOperator && (
          <div className="flex gap-3">
            <button
              onClick={() => fetchAndUpdateFromAPI()}
              className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              <TrendingUp className="mr-2 h-5 w-5" />
              Atualizar da API
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="mr-2 h-5 w-5" />
              Adicionar Taxa
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Filtrar:</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter('api')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'api'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              API
            </button>
            <button
              onClick={() => setFilter('manual')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === 'manual'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Manual
            </button>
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
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Par</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Taxa</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Fonte</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Data</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Criado por</th>
                  {isOperator && (
                    <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">Ações</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRates.map((rate) => (
                  <tr key={rate.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">
                        {rate.base_currency}/{rate.target_currency}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-lg font-bold text-gray-900">
                        {rate.rate.toFixed(4)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {rate.source === 'api' ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm text-green-700">API</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-4 w-4 text-orange-600" />
                            <span className="text-sm text-orange-700">Manual</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {format(new Date(rate.effective_date), 'dd/MM/yyyy', { locale: pt })}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {rate.created_by === 'system' ? 'Sistema' : rate.created_by?.substring(0, 8) + '...'}
                    </td>
                    {isOperator && (
                      <td className="py-3 px-4 text-right">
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
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>Nenhuma taxa de câmbio encontrada</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Adicionar Taxa Manual</h2>
              <button
                onClick={() => setShowAddModal(false)}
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
                <select
                  value={formData.baseCurrency}
                  onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="MZN">MZN - Metical</option>
                  <option value="USD">USD - Dólar</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Moeda Alvo
                </label>
                <select
                  value={formData.targetCurrency}
                  onChange={(e) => setFormData({ ...formData, targetCurrency: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione uma moeda</option>
                  {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taxa
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.rate}
                  onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.0000"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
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
                <input
                  type="text"
                  value={`${selectedRate.base_currency}/${selectedRate.target_currency}`}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nova Taxa
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.rate}
                  onChange={(e) => setFormData({ ...formData, rate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.0000"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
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
