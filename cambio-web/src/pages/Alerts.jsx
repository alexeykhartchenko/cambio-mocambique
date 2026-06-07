import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { AlertCondition } from '../types/enums';
import {
  Bell, Plus, Trash2, TrendingUp, TrendingDown, X, CheckCircle, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const Alerts = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    currencyPair: 'USD-MZN',
    condition: AlertCondition.ABOVE,
    threshold: ''
  });

  const currencyPairs = ['USD-MZN', 'ZAR-MZN', 'EUR-MZN', 'BRL-MZN', 'GBP-MZN'];

  const loadAlerts = useCallback(async () => {
    if (!user) return;
    try {
      const q = query(collection(db, 'alerts'), where('created_by', '==', user.uid));
      const querySnapshot = await getDocs(q);
      setAlerts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      toast.error('Erro ao carregar alertas');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadAlerts(); }, [loadAlerts]);

  const handleAddAlert = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'alerts'), {
        currency_pair: formData.currencyPair, condition: formData.condition,
        threshold: parseFloat(formData.threshold), is_active: true,
        created_by: user.uid, created_at: serverTimestamp()
      });
      toast.success('Alerta criado com sucesso');
      setShowAddModal(false);
      setFormData({ currencyPair: 'USD-MZN', condition: AlertCondition.ABOVE, threshold: '' });
      loadAlerts();
    } catch (error) {
      toast.error('Erro ao criar alerta');
    }
  };

  const handleToggleActive = async (alertId, currentStatus) => {
    try {
      await updateDoc(doc(db, 'alerts', alertId), { is_active: !currentStatus });
      toast.success(currentStatus ? 'Alerta desativado' : 'Alerta ativado');
      loadAlerts();
    } catch (error) {
      toast.error('Erro ao atualizar alerta');
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (!window.confirm('Tem certeza que deseja excluir este alerta?')) return;
    try {
      await deleteDoc(doc(db, 'alerts', alertId));
      toast.success('Alerta excluído com sucesso');
      loadAlerts();
    } catch (error) {
      toast.error('Erro ao excluir alerta');
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Alertas de Taxas</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Configure alertas para variações de taxas</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-gold mt-4 sm:mt-0">
          <Plus className="h-5 w-5" />
          Novo Alerta
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60 p-6">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-sm font-medium">Carregando alertas...</span>
            </div>
          </div>
        ) : alerts.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                  alert.is_active
                    ? 'border-amber-200/80 bg-gradient-to-br from-amber-50/80 to-white/80 dark:border-amber-800/50 dark:from-amber-950/30 dark:to-gray-900/80'
                    : 'border-gray-200/80 bg-white/50 opacity-60 dark:border-gray-800/50 dark:bg-gray-900/50'
                }`}
              >
                <div className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-gradient-to-br from-amber-500/10 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative z-10">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {alert.condition === AlertCondition.ABOVE ? (
                        <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                      )}
                      <span className="font-semibold text-gray-900 dark:text-white">{alert.currency_pair}</span>
                    </div>
                    <button onClick={() => handleDeleteAlert(alert.id)} className="rounded-lg p-1.5 text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {alert.condition === AlertCondition.ABOVE ? 'Acima de' : 'Abaixo de'}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{alert.threshold.toFixed(4)}</p>
                  </div>
                </div>

                <div className="mt-4 border-t border-gray-200/80 pt-3 dark:border-gray-800/50">
                  <button
                    onClick={() => handleToggleActive(alert.id, alert.is_active)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
                      alert.is_active
                        ? 'bg-emerald-100/80 text-emerald-700 hover:bg-emerald-200/80 hover:shadow-sm dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50'
                        : 'bg-gray-200/80 text-gray-600 hover:bg-gray-300/80 hover:text-gray-700 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    <CheckCircle className={`h-4 w-4 ${alert.is_active ? 'text-emerald-600 dark:text-emerald-300' : 'text-gray-400 dark:text-gray-500'}`} />
                    {alert.is_active ? 'Ativo' : 'Inativo'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-16">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
              <Bell className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Nenhum alerta configurado</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Clique em "Novo Alerta" para começar</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" onClick={() => setShowAddModal(false)}>
          <div className="relative w-full max-w-md animate-fade-in rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Alerta</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Defina as condições do alerta</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddAlert}>
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Par de Moedas</label>
                  <select value={formData.currencyPair} onChange={(e) => setFormData({ ...formData, currencyPair: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100">
                    {currencyPairs.map(pair => <option key={pair} value={pair}>{pair}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Condição</label>
                  <select value={formData.condition} onChange={(e) => setFormData({ ...formData, condition: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100">
                    <option value={AlertCondition.ABOVE}>Acima de</option>
                    <option value={AlertCondition.BELOW}>Abaixo de</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Valor Limite</label>
                  <input type="number" step="0.0001" value={formData.threshold} onChange={(e) => setFormData({ ...formData, threshold: e.target.value })} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 placeholder-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 dark:placeholder-gray-500" placeholder="0.0000" required />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" className="btn-gold flex-1">Criar Alerta</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Alerts;
