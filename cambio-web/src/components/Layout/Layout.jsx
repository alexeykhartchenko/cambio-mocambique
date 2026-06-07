import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ChangePasswordModal from '../common/ChangePasswordModal';
import UserMenu from '../common/UserMenu';
import Logo from '../Logo';
import ThemeToggle from '../ThemeToggle';
import {
  LayoutDashboard, TrendingUp, Users, Bell, FileText, Settings,
  LogOut, Menu, ArrowLeftRight, ChevronRight, X
} from 'lucide-react';

const menuSections = [
  {
    label: 'Navegação',
    items: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin'] },
      { path: '/taxas', label: 'Taxas de Câmbio', icon: TrendingUp, roles: ['admin', 'operator', 'viewer'] },
      { path: '/operacoes', label: 'Operações', icon: ArrowLeftRight, roles: ['admin', 'operator'] },
      { path: '/alertas', label: 'Alertas', icon: Bell, roles: ['admin', 'operator'] },
    ],
  },
  {
    label: 'Administração',
    items: [
      { path: '/usuarios', label: 'Usuários', icon: Users, roles: ['admin'] },
      { path: '/auditoria', label: 'Auditoria', icon: FileText, roles: ['admin'] },
      { path: '/configuracoes', label: 'Configurações', icon: Settings, roles: ['admin'] },
    ],
  },
];

const pageMeta = {
  '/': { title: 'Dashboard', icon: LayoutDashboard },
  '/taxas': { title: 'Taxas de Câmbio', icon: TrendingUp },
  '/operacoes': { title: 'Operações', icon: ArrowLeftRight },
  '/usuarios': { title: 'Usuários', icon: Users },
  '/alertas': { title: 'Alertas', icon: Bell },
  '/auditoria': { title: 'Auditoria', icon: FileText },
  '/configuracoes': { title: 'Configurações', icon: Settings },
};

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const { userProfile, logout, mustChangePassword } = useAuth();
  const location = useLocation();

  const filteredSections = useMemo(() =>
    menuSections
      .map((s) => ({ ...s, items: s.items.filter((i) => i.roles.includes(userProfile?.role)) }))
      .filter((s) => s.items.length > 0),
    [userProfile]
  );

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
  const currentMeta = pageMeta[location.pathname] || pageMeta['/'];
  const PageIcon = currentMeta.icon;

  const handleLogout = async () => {
    try { await logout(); } catch (e) { console.error('Erro ao sair:', e); }
  };

  useEffect(() => { setSidebarOpen(false); }, [location.pathname]);

  const expanded = sidebarExpanded;
  const sidebarW = expanded ? 256 : 72;

  return (
    <div className="flex min-h-screen bg-[#f8f6f3] dark:bg-[#1a1d29]">
      <aside
        onMouseEnter={() => setSidebarExpanded(true)}
        onMouseLeave={() => setSidebarExpanded(false)}
        className="fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-gray-200/50 bg-white/90 backdrop-blur-2xl transition-[width] duration-300 ease-out dark:border-gray-700/30 dark:bg-[#1e2233]/90 lg:flex"
        style={{ width: sidebarW }}
      >
        <div className={`flex h-16 shrink-0 items-center border-b border-gray-200/50 px-3 transition-all duration-300 dark:border-gray-800/40 ${expanded ? 'justify-between' : 'justify-center'}`}>
          {expanded ? (
            <Logo linkable />
          ) : (
            <Link to="/">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-moz-goldDark shadow-lg shadow-amber-500/20 transition-all duration-300 hover:scale-105 hover:shadow-amber-500/30">
                <span className="text-sm font-extrabold tracking-tight text-white">CM</span>
              </div>
            </Link>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-4">
          {filteredSections.map((section) => (
            <div key={section.label} className={`mb-6 ${!expanded ? 'space-y-0.5' : ''}`}>
              {expanded && (
<p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-400">
                  {section.label}
                </p>
              )}
              <div className={expanded ? 'space-y-0.5' : 'flex flex-col items-center gap-1'}>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`group relative flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                        expanded
                          ? `gap-3 px-3 py-2.5 ${active ? 'bg-gradient-to-r from-amber-50 to-amber-50/50 text-amber-700 dark:from-amber-950/50 dark:to-amber-950/20 dark:text-amber-300' : 'text-gray-600 hover:bg-gray-100/80 dark:text-gray-300 dark:hover:bg-gray-800/50'}`
                          : `justify-center p-2.5 ${active ? 'bg-gradient-to-r from-amber-50 to-amber-50/50 text-amber-700 dark:from-amber-950/50 dark:to-amber-950/20 dark:text-amber-300' : 'text-gray-400 hover:bg-gray-100/80 dark:text-gray-400 dark:hover:bg-gray-800/50'}`
                      }`}
                      title={!expanded ? item.label : undefined}
                    >
                      {active && expanded && (
                        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-r-full bg-gradient-to-b from-amber-500 to-moz-gold shadow-gold" />
                      )}
                      <Icon
                        size={20}
                        strokeWidth={active ? 2.5 : 2}
                        className={`shrink-0 transition-all duration-200 ${
                          active
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-400 dark:group-hover:text-gray-200'
                        }`}
                      />
                      {expanded && (
                        <>
                          <span className="flex-1 whitespace-nowrap">{item.label}</span>
                          {active && <ChevronRight className="h-4 w-4 text-amber-400 dark:text-amber-500" />}
                        </>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className={`border-t border-gray-200/50 px-4 py-4 dark:border-gray-800/40 ${expanded ? '' : 'flex items-center justify-center'}`}>
          {expanded ? (
<div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <span className="relative inline-flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="font-medium">Sistema activo</span>
              </div>
              <span className="font-medium">v2.0</span>
            </div>
          ) : (
            <span className="relative inline-flex h-2 w-2" title="Sistema activo">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
          )}
        </div>
      </aside>

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-gray-200/50 bg-white/90 backdrop-blur-2xl transition-all duration-300 lg:hidden dark:border-gray-700/30 dark:bg-[#1e2233]/90 ${
          sidebarOpen ? 'w-64' : 'w-0 border-0'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200/50 px-5 dark:border-gray-800/40">
          <Logo linkable />
          <button onClick={() => setSidebarOpen(false)} className="rounded-xl p-1.5 text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {filteredSections.map((section) => (
            <div key={section.label} className="mb-6">
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-amber-50 to-amber-50/50 text-amber-700 dark:from-amber-950/50 dark:to-amber-950/20 dark:text-amber-300'
                          : 'text-gray-600 hover:bg-gray-100/80 dark:text-gray-400 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      {active && (
                        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-r-full bg-gradient-to-b from-amber-500 to-moz-gold shadow-gold" />
                      )}
                      <Icon size={20} strokeWidth={active ? 2.5 : 2} className={`shrink-0 ${active ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400'}`} />
                      <span className="flex-1">{item.label}</span>
                      {active && <ChevronRight className="h-4 w-4 text-amber-400" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-gray-200/50 px-4 py-4 dark:border-gray-800/40">
          <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500">
            <div className="flex items-center gap-2">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="font-medium">Sistema activo</span>
            </div>
            <span className="font-medium">v2.0</span>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm animate-fade-in lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col transition-all duration-300 lg:pl-[72px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-gray-200/60 bg-white/70 px-4 backdrop-blur-2xl transition-all dark:border-gray-700/30 dark:bg-[#1e2233]/70 sm:px-6 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center justify-center rounded-xl p-2 text-gray-500 transition-all hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
            aria-label="Abrir menu"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 text-amber-600 shadow-sm dark:from-amber-950/50 dark:to-amber-900/30 dark:text-amber-400">
              <PageIcon size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">{currentMeta.title}</h1>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {userProfile?.name ? `Bem-vindo, ${userProfile.name.split(' ')[0]}` : 'Painel de controlo'}
              </p>
            </div>
          </div>

          <div className="flex-1" />

          <ThemeToggle />

          <button
            onClick={handleLogout}
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm transition-all duration-200 hover:bg-gray-50 hover:text-red-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-750 dark:hover:text-red-400 sm:inline-flex"
            title="Sair"
          >
            <LogOut size={16} />
          </button>

          <div className="ml-1 border-l border-gray-200 pl-3 dark:border-gray-700">
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      {mustChangePassword && <ChangePasswordModal />}
    </div>
  );
};

export default Layout;
