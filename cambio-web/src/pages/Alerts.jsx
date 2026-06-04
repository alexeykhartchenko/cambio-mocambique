import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';
import { AlertCondition } from '../../types/enums';
import {
  Bell,
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  X,
  CheckCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const Alerts = () => {
  const { user, userProfile } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    currencyPair: 'USD-MZN',
    condition: AlertCondition.ABOVE,
    threshold: ''
  });

  const currencyPairs = [
    'USD-MZN', 'ZAR-MZN', 'EUR-MZN', 'BRL-MZN', 'GBP-MZN'
  ];

  useEffect(() => {
    loadAlerts();
  }, [user]);

  const loadAlerts = async () => {
    if (!user) return;

    try {
      const q = query(
        collection(db, 'alerts'),
        where('created_by', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const alertsList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAlerts(alertsList);
    } catch (error) {
      console.error('Erro ao carregar alertas:', error);
      toast.error('Erro ao carregar alertas');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAlert = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'alerts'), {
        currency_pair: formData.currencyPair,
        condition: formData.condition,
        threshold: parseFloat(formData.threshold),
        is_active: true,
        created_by: user.uid,
        created_at: serverTimestamp()
      });

      toast.success('Alerta criado com sucesso');
      setShowAddModal(false);
      setFormData({ currencyPair: 'USD-MZN', condition: AlertCondition.ABOVE, threshold: '' });
      loadAlerts();
    } catch (error) {
      console.error('Erro ao criar alerta:', error);
      toast.error('Erro ao criar alerta');
    }
  };

  const handleToggleActive = async (alertId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'alerts', alertId), {
        is_active: !currentStatus
      });
      toast.success(currentStatus ? 'Alerta desativado' : 'Alerta ativado');
      loadAlerts();
    } catch (error) {
      console.error('Erro ao atualizar alerta:', error);
      toast.error('Erro ao atualizar alerta');
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (!window.confirm('Tem certeza que deseja excluir este alerta?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'alerts', alertId));
      toast.success('Alerta excluído com sucesso');
      loadAlerts();
    } catch (error) {
      console.error('Erro ao excluir alerta:', error);
      toast.error('Erro ao excluir alerta');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Alertas de Taxas</h1>
          <p className="text-gray-600 mt-1">Configure alertas para variações de taxas</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="mr-2 h-5 w-5" />
          Novo Alerta
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : alerts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`border rounded-lg p-4 ${
                  alert.is_active
                    ? 'border-blue-200 bg-blue-50'
                    : 'border-gray-200 bg-gray-50 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {alert.condition === AlertCondition.ABOVE ? (
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-600" />
                    )}
                    <span className="font-semibold text-gray-900">
                      {alert.currency_pair}
                    </span>
                  </div>
                  <button
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="text-red-600 hover:bg-red-50 p-1 rounded transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    {alert.condition === AlertCondition.ABOVE ? 'Acima de' : 'Abaixo de'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900">
                    {alert.threshold.toFixed(4)}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleToggleActive(alert.id, alert.is_active)}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      alert.is_active
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    <CheckCircle className="h-4 w-4" />
                    {alert.is_active ? 'Ativo' : 'Inativo'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Bell className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>Nenhum alerta configurado</p>
            <p className="text-sm mt-2">Clique em "Novo Alerta" para começar</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Novo Alerta</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddAlert} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Par de Moedas
                </label>
                <select
                  value={formData.currencyPair}
                  onChange={(e) => setFormData({ ...formData, currencyPair: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {currencyPairs.map(pair => (
                    <option key={pair} value={pair}>{pair}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Condição
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={AlertCondition.ABOVE}>Acima de</option>
                  <option value={AlertCondition.BELOW}>Abaixo de</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valor Limite
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.threshold}
                  onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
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
                  Criar Alerta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;
