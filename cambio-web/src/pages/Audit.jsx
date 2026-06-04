import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { auditService } from '../../services/auditService';
import {
  FileText,
  Filter,
  Calendar,
  User,
  Activity
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

const Audit = () => {
  const { userProfile } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    action: '',
    entityType: ''
  });

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const auditLogs = await auditService.getAuditLogs(filter, 100);
      setLogs(auditLogs);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionBadge = (action) => {
    const badges = {
      rate_created: { color: 'bg-green-100 text-green-800', label: 'Taxa Criada' },
      rate_updated: { color: 'bg-blue-100 text-blue-800', label: 'Taxa Atualizada' },
      rate_deactivated: { color: 'bg-orange-100 text-orange-800', label: 'Taxa Desativada' },
      user_created: { color: 'bg-purple-100 text-purple-800', label: 'Usuário Criado' },
      user_updated: { color: 'bg-indigo-100 text-indigo-800', label: 'Usuário Atualizado' },
      user_login: { color: 'bg-gray-100 text-gray-800', label: 'Login' }
    };
    const badge = badges[action] || { color: 'bg-gray-100 text-gray-800', label: action };
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  if (userProfile?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
        <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Logs de Auditoria</h1>
        <p className="text-gray-600 mt-1">Histórico de todas as ações no sistema</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <Filter className="h-5 w-5 text-gray-600" />
          <select
            value={filter.action}
            onChange={(e) => setFilter({ ...filter, action: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Todas as Ações</option>
            <option value="rate_created">Taxa Criada</option>
            <option value="rate_updated">Taxa Atualizada</option>
            <option value="rate_deactivated">Taxa Desativada</option>
            <option value="user_created">Usuário Criado</option>
            <option value="user_updated">Usuário Atualizado</option>
            <option value="user_login">Login</option>
          </select>
          <button
            onClick={loadLogs}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Filtrar
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Data/Hora</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Ação</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Entidade</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Usuário</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss', { locale: pt })}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {log.entity_type}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          {log.user_id === 'system' ? 'Sistema' : log.user_id?.substring(0, 8) + '...'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {log.changes && Object.keys(log.changes).length > 0 ? (
                        <details className="cursor-pointer">
                          <summary className="text-blue-600 hover:text-blue-700">Ver detalhes</summary>
                          <pre className="mt-2 p-2 bg-gray-50 rounded text-xs overflow-x-auto">
                            {JSON.stringify(log.changes, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>Nenhum log de auditoria encontrado</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Audit;
