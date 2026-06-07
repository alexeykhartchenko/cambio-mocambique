import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { auditService } from '../services/auditService';
import {
  FileText, Filter, Calendar, User
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

const Audit = () => {
  const { userProfile } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ action: '', entityType: '' });

  const loadLogs = useCallback(async () => {
    try {
      const auditLogs = await auditService.getAuditLogs(filter, 100);
      setLogs(auditLogs);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  const getActionBadge = (action) => {
    const badges = {
      rate_created: { badge: 'badge-green', label: 'Taxa Criada' },
      rate_updated: { badge: 'badge-blue', label: 'Taxa Atualizada' },
      rate_deactivated: { badge: 'badge-orange', label: 'Taxa Desativada' },
      user_created: { badge: 'badge-purple', label: 'Usuário Criado' },
      user_updated: { badge: 'badge-indigo', label: 'Usuário Atualizado' },
      user_login: { badge: 'badge-gray', label: 'Login' },
    };
    const badge = badges[action] || { badge: 'badge-gray', label: action };
    return <span className={badge.badge}>{badge.label}</span>;
  };

  if (userProfile?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-20">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
          <FileText className="h-8 w-8 text-gray-400" />
        </div>
        <p className="text-lg font-semibold text-gray-900 dark:text-white">Acesso Negado</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Você não tem permissão para acessar esta página.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Logs de Auditoria</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Histórico de todas as ações no sistema</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
        <div className="border-b border-gray-200/80 p-5 dark:border-gray-800/50">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filtros:</span>
            </div>
            <select
              value={filter.action}
              onChange={(e) => setFilter({ ...filter, action: e.target.value })}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 shadow-sm transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-100 max-w-xs"
            >
              <option value="">Todas as Ações</option>
              <option value="rate_created">Taxa Criada</option>
              <option value="rate_updated">Taxa Atualizada</option>
              <option value="rate_deactivated">Taxa Desativada</option>
              <option value="user_created">Usuário Criado</option>
              <option value="user_updated">Usuário Atualizado</option>
              <option value="user_login">Login</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
              <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-gray-200 border-t-amber-500 dark:border-gray-700" />
              <span className="text-sm font-medium">Carregando...</span>
            </div>
          </div>
        ) : logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/80 dark:border-gray-800/50">
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Data/Hora</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Ação</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Entidade</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Usuário</th>
                  <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">Detalhes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, idx) => (
                  <tr key={log.id} className={`border-b border-gray-100 transition-colors duration-150 hover:bg-gray-50/80 dark:border-gray-800 dark:hover:bg-gray-800/40 ${idx % 2 === 0 ? 'bg-white/40 dark:bg-gray-900/40' : 'bg-white/20 dark:bg-gray-900/20'}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {format(new Date(log.timestamp), 'dd/MM/yyyy HH:mm:ss', { locale: pt })}
                      </div>
                    </td>
                    <td className="px-4 py-3">{getActionBadge(log.action)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{log.entity_type}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {log.user_id === 'system' ? 'Sistema' : log.user_id?.substring(0, 8) + '...'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {log.changes && Object.keys(log.changes).length > 0 ? (
                        <details className="cursor-pointer">
                          <summary className="text-brand-600 hover:text-brand-700 dark:text-brand-400">Ver detalhes</summary>
                          <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-50 p-2 text-xs dark:bg-gray-800/50">
                            {JSON.stringify(log.changes, null, 2)}
                          </pre>
                        </details>
                      ) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">Nenhum log de auditoria encontrado</p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Nenhuma ação foi registrada no sistema até o momento.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Audit;
