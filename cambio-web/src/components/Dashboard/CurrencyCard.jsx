import { formatCurrency } from '../../services/exchangeRateService';
import { Copy, TrendingUp, TrendingDown } from 'lucide-react';
import { useState } from 'react';

const CurrencyCard = ({ currency, flag, buyRate, sellRate }) => {
  const [copied, setCopied] = useState(null);
  const spread = sellRate && buyRate ? Number(sellRate) - Number(buyRate) : 0;
  const spreadPercent = buyRate && sellRate ? ((spread / Number(buyRate)) * 100).toFixed(2) : '0.00';
  const isSpreadHigh = spreadPercent > 1;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-gray-200/50 bg-gradient-to-br from-white/60 to-white/30 shadow-lg backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-amber-300/50 hover:shadow-2xl dark:border-gray-700/50 dark:from-gray-800/60 dark:to-gray-800/30 dark:hover:border-amber-600/30">
      <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-gradient-to-br from-amber-400/15 to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative z-10 space-y-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-gray-100 to-gray-50 text-2xl shadow-md dark:from-gray-800 dark:to-gray-700">
              {flag}
            </span>
            <div>
              <p className="text-sm font-bold tracking-tight text-gray-900 dark:text-white">{currency.code}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{currency.name}</p>
            </div>
          </div>

          <div className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold transition-all duration-300 ${
            isSpreadHigh
              ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
          }`}>
            {isSpreadHigh ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {spreadPercent}%
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-700" />

        <div className="group/buy relative space-y-2">
          <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-emerald-600 dark:text-emerald-400">
            Compra
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xl font-black tracking-tight text-emerald-700 dark:text-emerald-300">
              {formatCurrency(buyRate)}
            </p>
            <button
              onClick={() => copyToClipboard(buyRate, 'buy')}
              className="cursor-pointer rounded-lg p-2 text-emerald-600 opacity-0 transition-all duration-300 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/30 group-hover/buy:opacity-100"
              title="Copiar"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          {copied === 'buy' && <p className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">✓ Copiado</p>}
        </div>

        <div className="group/sell relative space-y-2">
          <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-red-600 dark:text-red-400">
            Venda
          </p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xl font-black tracking-tight text-red-700 dark:text-red-300">
              {formatCurrency(sellRate)}
            </p>
            <button
              onClick={() => copyToClipboard(sellRate, 'sell')}
              className="cursor-pointer rounded-lg p-2 text-red-600 opacity-0 transition-all duration-300 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30 group-hover/sell:opacity-100"
              title="Copiar"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          {copied === 'sell' && <p className="text-[9px] font-bold text-red-600 dark:text-red-400">✓ Copiado</p>}
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-gray-200/50 pt-3 text-xs dark:border-gray-700/50">
          <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-900/50">
            <p className="mb-1 font-semibold text-gray-500 dark:text-gray-400">Margem</p>
            <p className="font-bold text-gray-900 dark:text-white">{spread.toFixed(4)} MZN</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-2 dark:bg-gray-900/50">
            <p className="mb-1 font-semibold text-gray-500 dark:text-gray-400">Ratio</p>
            <p className="font-bold text-gray-900 dark:text-white">{(Number(sellRate) / Number(buyRate)).toFixed(4)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CurrencyCard;
