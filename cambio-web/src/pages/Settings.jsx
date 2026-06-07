import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, AlertTriangle, Database, Key, Globe, Bell } from 'lucide-react';

const Settings = () => {
  const { userProfile } = useAuth();

  if (userProfile?.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg py-20">
        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-10 text-center shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-red-100 to-orange-50 dark:from-red-900/30 dark:to-orange-800/20">
            <ShieldAlert className="h-10 w-10 text-red-500 dark:text-red-400" />
          </div>
          <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Acesso Negado</h2>
          <p className="mb-6 text-gray-500 dark:text-gray-400">Você não tem permissão para acessar esta página.</p>
          <div className="mx-auto flex max-w-xs items-center gap-3 rounded-xl bg-amber-50/80 p-4 text-left text-sm text-amber-800 dark:bg-amber-900/20 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>Apenas administradores do sistema podem visualizar e gerenciar as configurações.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Configurações</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Gerencie as configurações do sistema</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-blue-800/20">
              <Key className="h-5.5 w-5.5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">APIs de Câmbio</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Configure as APIs de taxas</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">ExchangeRate-API Key</label>
              <input type="password" placeholder="••••••••••••••••" className="input" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">API de Backup (CurrencyAPI)</label>
              <input type="password" placeholder="••••••••••••••••" className="input" />
            </div>
            <button className="btn-primary w-full">Salvar Configurações</button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 dark:from-emerald-900/30 dark:to-emerald-800/20">
              <Globe className="h-5.5 w-5.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Configurações Gerais</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Moeda base e preferências</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Moeda Base</label>
              <select className="select">
                <option value="MZN">MZN - Metical Moçambicano</option>
                <option value="USD">USD - Dólar Americano</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Fuso Horário</label>
              <select className="select">
                <option value="Africa/Maputo">Africa/Maputo (CAT, UTC+2)</option>
              </select>
            </div>
            <button className="btn-success w-full">Salvar Configurações</button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-900/30 dark:to-purple-800/20">
              <Bell className="h-5.5 w-5.5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notificações</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Configure alertas e notificações</p>
            </div>
          </div>
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl bg-gray-50/50 px-4 py-3 dark:bg-gray-800/30">
              <div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Notificações por Email</span>
                <p className="text-xs text-gray-500 dark:text-gray-400">Receba atualizações por email</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:shadow-sm after:transition-all peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300/50 dark:bg-gray-700 dark:after:border-gray-600 dark:peer-checked:bg-brand-500" />
              </label>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-gray-50/50 px-4 py-3 dark:bg-gray-800/30">
              <div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Alertas de Variação</span>
                <p className="text-xs text-gray-500 dark:text-gray-400">Notifique quando houver grandes variações</p>
              </div>
              <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:shadow-sm after:transition-all peer-checked:bg-brand-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-300/50 dark:bg-gray-700 dark:after:border-gray-600 dark:peer-checked:bg-brand-500" />
              </label>
            </div>
            <button className="btn-primary w-full">Salvar Preferências</button>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-6 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-orange-800/20">
              <Database className="h-5.5 w-5.5 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Backup e Dados</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Gerencie backups e dados</p>
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/50 p-4 text-center dark:border-gray-700 dark:bg-gray-800/30">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Último Backup</p>
              <p className="mt-1.5 text-lg font-semibold text-gray-900 dark:text-white">Nunca realizado</p>
            </div>
            <button className="btn-danger w-full">Criar Backup Agora</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
