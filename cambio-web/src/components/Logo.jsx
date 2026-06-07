import { Link } from 'react-router-dom';

const Logo = ({ compact = false, className = '', linkable = false, showTagline = true }) => {
  const content = (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="group relative flex h-10 w-10 items-center justify-center">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-moz-gold opacity-90 blur-sm transition-all duration-300 group-hover:opacity-100 group-hover:blur-md" />
        <div className="relative flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-moz-goldDark shadow-lg shadow-amber-500/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-amber-500/30">
          <span className="text-sm font-extrabold tracking-tight text-white">CM</span>
        </div>
      </div>
      {!compact && (
        <div>
          <p className="text-base font-bold tracking-tight text-gray-900 dark:text-white">Cambio</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gray-400 dark:text-gray-500">Moçambique</p>
        </div>
      )}
    </div>
  );

  if (linkable) {
    return <Link to="/">{content}</Link>;
  }

  return content;
};

export default Logo;
