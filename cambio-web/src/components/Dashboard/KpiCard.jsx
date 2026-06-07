import Sparkline from '../Sparkline';
import { TrendingUp, TrendingDown } from 'lucide-react';

const KpiCard = ({
  title,
  value,
  note,
  trend,
  icon,
  accentClass = 'bg-gradient-to-br from-gray-100 to-gray-50 text-gray-900 dark:from-gray-800 dark:to-gray-750 dark:text-gray-100',
  sparkData = []
}) => {
  const isTrendUp = trend && (trend.includes('↑') || trend.includes('novo'));

  return (
    <div className="group relative overflow-hidden rounded-[28px] border border-gray-200/80 bg-white/80 p-6 shadow-sm shadow-black/5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 dark:border-gray-800/50 dark:bg-gray-900/80">
      <div className="pointer-events-none absolute -inset-px rounded-[28px] opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-amber-500/[0.03] to-transparent" />
      </div>

      <div className="relative z-10 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 dark:text-gray-500">
              {title}
            </p>
          </div>
          {icon && (
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${accentClass} shadow-lg shadow-current/10 transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl`}>
              {icon}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-4xl font-black tracking-tight text-gray-900 transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-amber-400 group-hover:to-amber-200 group-hover:bg-clip-text group-hover:text-transparent dark:text-white">
            {value}
          </p>

          {trend && (
            <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isTrendUp
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
            }`}>
              {isTrendUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
              {trend}
            </div>
          )}
        </div>

        {note && (
          <p className="text-xs font-medium leading-relaxed text-gray-500 dark:text-gray-400">
            {note}
          </p>
        )}

        {sparkData.length > 0 && (
          <div className="border-t border-gray-100/50 pt-3 dark:border-gray-800/30">
            <div className="flex items-end justify-between gap-2">
              <Sparkline data={sparkData} width={120} height={32} color="#f5a623" />
              <span className="text-[10px] font-semibold text-gray-400">Tendência</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KpiCard;
