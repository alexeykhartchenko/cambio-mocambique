import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo escuro'}
      className="group relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white/80 text-gray-500 shadow-sm backdrop-blur-xl transition-all duration-200 hover:bg-gray-50 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800/70 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-amber-400/0 to-amber-500/0 transition-all duration-300 group-hover:from-amber-400/10 group-hover:to-amber-500/5 dark:group-hover:from-amber-400/5" />
      {theme === 'dark' ? (
        <Sun className="relative h-4 w-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-45" />
      ) : (
        <Moon className="relative h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
      )}
    </button>
  );
};

export default ThemeToggle;
