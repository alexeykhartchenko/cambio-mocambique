import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const UserMenu = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { user, userProfile, logout, isAdmin } = useAuth();

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = (userProfile?.name || user?.email || 'U')
    .split(' ')
    .map(w => w.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const displayName = userProfile?.name || user?.email || 'Usuário';
  const roleLabel = { admin: 'Administrador', operator: 'Operador', viewer: 'Visualizador' }[userProfile?.role] || userProfile?.role;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="group flex items-center gap-2 rounded-xl p-1.5 transition-all duration-200 hover:bg-gray-100/80 dark:hover:bg-gray-800/50"
      >
        <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-moz-gold text-xs font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
          {initials}
          <div className="absolute inset-0 rounded-full bg-white/10 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <div className="hidden text-left md:block">
          <p className="max-w-[120px] truncate text-sm font-medium text-gray-900 dark:text-white">{displayName}</p>
          <p className="max-w-[120px] truncate text-[11px] font-medium capitalize text-gray-500 dark:text-gray-400">{roleLabel}</p>
        </div>
        <ChevronDown className={`hidden h-4 w-4 text-gray-400 transition-all duration-200 md:block ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 animate-scale-in overflow-hidden rounded-2xl border border-gray-200/80 bg-white/90 shadow-xl shadow-black/5 backdrop-blur-xl dark:border-gray-700/50 dark:bg-gray-900/90">
          <div className="border-b border-gray-100/80 px-4 py-3 dark:border-gray-800/50">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{displayName}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
          </div>

          <div className="p-1.5">
            <Link
              to="/configuracoes"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-all duration-150 hover:bg-gray-100/80 dark:text-gray-300 dark:hover:bg-gray-800/50"
            >
              <User className="h-4 w-4 text-gray-400" />
              Meu Perfil
            </Link>
            {isAdmin && (
              <Link
                to="/configuracoes"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition-all duration-150 hover:bg-gray-100/80 dark:text-gray-300 dark:hover:bg-gray-800/50"
              >
                <Settings className="h-4 w-4 text-gray-400" />
                Configurações
              </Link>
            )}
          </div>

          <div className="border-t border-gray-100/80 p-1.5 dark:border-gray-800/50">
            <button
              onClick={() => { setOpen(false); logout(); }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-all duration-150 hover:bg-red-50/80 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
