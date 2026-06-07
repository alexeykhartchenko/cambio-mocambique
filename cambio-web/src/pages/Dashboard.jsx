import { useMemo } from 'react';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { useAuth } from '../contexts/AuthContext';
import { CURRENCIES, formatCurrency } from '../services/exchangeRateService';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import {
  TrendingUp, TrendingDown, ArrowUpRight,
  Globe, Wallet, LineChart, Sparkles, Clock, Target,
  Zap, Percent, BarChart3, DollarSign
} from 'lucide-react';
import TrendChart from '../components/Dashboard/TrendChart';
import DistributionChart from '../components/Dashboard/DistributionChart';
import ExportButton from '../components/ExportButton';

const Dashboard = () => {
  const { rates, loading, lastUpdate } = useExchangeRates();
  const { userProfile } = useAuth();

  const displayRates = useMemo(() => {
    const codes = ['USD', 'ZAR', 'EUR', 'BRL', 'GBP'];
    return rates.filter((r) => codes.includes(r.target_currency));
  }, [rates]);

  const summary = useMemo(() => {
    const activePairs = rates.length;
    const validSpreads = rates
      .filter((r) => r.buy_rate && r.sell_rate)
      .map((r) => ((Number(r.sell_rate) - Number(r.buy_rate)) / Number(r.buy_rate)) * 100);
    const avgSpread = validSpreads.length
      ? validSpreads.reduce((a, b) => a + b, 0) / validSpreads.length
      : 0;
    const highestBuy = displayRates.reduce((best, r) =>
      !best || Number(r.buy_rate) > Number(best.buy_rate) ? r : best, null);
    const highestSpread = displayRates.reduce((best, r) => {
      const sp = Number(r.sell_rate) - Number(r.buy_rate);
      return !best || sp > best.spread ? { ...r, spread: sp } : best;
    }, null);
    return { activePairs, avgSpread, highestBuy, highestSpread };
  }, [rates, displayRates]);

  const healthColor = summary.avgSpread < 0.7 ? 'emerald' : summary.avgSpread < 1.5 ? 'amber' : 'red';
  const healthLabel = summary.avgSpread < 0.7 ? 'Estável' : summary.avgSpread < 1.5 ? 'Moderado' : 'Volátil';

  const trendChartData = useMemo(() => ({
    labels: displayRates.map((r) => r.target_currency),
    datasets: [
      {
        label: 'Compra',
        data: displayRates.map((r) => Number(r.buy_rate) || 0),
        borderColor: '#22C55E',
        backgroundColor: 'rgba(34, 197, 94, 0.08)',
        tension: 0.35, pointRadius: 3, pointHoverRadius: 5,
        borderWidth: 2.5, fill: true,
      },
      {
        label: 'Venda',
        data: displayRates.map((r) => Number(r.sell_rate) || 0),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.08)',
        tension: 0.35, pointRadius: 3, pointHoverRadius: 5,
        borderWidth: 2.5, fill: true,
      },
    ],
  }), [displayRates]);

  const distChartData = useMemo(() => ({
    labels: displayRates.map((r) => r.target_currency),
    datasets: [{
      label: 'Spread (MZN)',
      data: displayRates.map((r) => Number(r.sell_rate) - Number(r.buy_rate) || 0),
      backgroundColor: displayRates.map((_, i) =>
        i % 2 === 0 ? 'rgba(245, 166, 35, 0.7)' : 'rgba(245, 166, 35, 0.35)'),
      borderRadius: 6,
    }],
  }), [displayRates]);

  const getCurrency = (code) => CURRENCIES.find((c) => c.code === code) || { code, name: code, flag: '🏳️' };
  const formattedLastUpdate = lastUpdate
    ? format(new Date(lastUpdate), "dd/MM 'às' HH:mm", { locale: pt })
    : '—';

  const metrics = [
    {
      label: 'Pares Activos', value: loading ? '—' : String(summary.activePairs),
      sub: `${displayRates.length} prioritários`, icon: Globe,
      lightBg: 'bg-blue-50', lightIcon: 'text-blue-600',
      darkBg: 'bg-blue-500/20', darkIcon: 'text-blue-300',
    },
    {
      label: 'Spread Médio', value: loading ? '—' : `${summary.avgSpread.toFixed(2)}%`,
      sub: summary.avgSpread > 1 ? '↑ Elevado' : '↓ Controlado', icon: Percent,
      lightBg: 'bg-emerald-50', lightIcon: 'text-emerald-600',
      darkBg: 'bg-emerald-500/20', darkIcon: 'text-emerald-300',
    },
    {
      label: 'Maior Compra', value: summary.highestBuy?.target_currency || '—',
      sub: summary.highestBuy ? formatCurrency(summary.highestBuy.buy_rate) : '', icon: ArrowUpRight,
      lightBg: 'bg-violet-50', lightIcon: 'text-violet-600',
      darkBg: 'bg-violet-500/20', darkIcon: 'text-violet-300',
    },
    {
      label: 'Maior Spread', value: summary.highestSpread?.target_currency || '—',
      sub: summary.highestSpread ? `${summary.highestSpread.spread.toFixed(3)} MZN` : '', icon: Target,
      lightBg: 'bg-amber-50', lightIcon: 'text-amber-600',
      darkBg: 'bg-amber-500/20', darkIcon: 'text-amber-300',
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3 shadow-sm dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <span className="relative inline-flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">Sistema Activo</span>
        </div>
        <span className="h-4 w-px bg-gray-200 dark:bg-gray-600/30" />
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="h-3.5 w-3.5" />
          <span>{formattedLastUpdate}</span>
        </div>
        <span className="h-4 w-px bg-gray-200 dark:bg-gray-600/30" />
        <div className="flex items-center gap-1.5 text-xs">
          <span className={`inline-block h-2 w-2 rounded-full ${
            healthColor === 'emerald' ? 'bg-emerald-500' : healthColor === 'amber' ? 'bg-amber-500' : 'bg-red-500'
          }`} />
          <span className={`font-semibold ${
            healthColor === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' : healthColor === 'amber' ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'
          }`}>{healthLabel}</span>
          <span className="text-gray-500 dark:text-gray-400">• Spread {summary.avgSpread.toFixed(2)}%</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Olá, <span className="font-semibold text-gray-900 dark:text-gray-100">{userProfile?.name?.split(' ')[0] || 'Usuário'}</span>
          </span>
          <DollarSign className="h-4 w-4 text-amber-500" />
        </div>
      </div>

      {/* KPI Strip */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="flex min-w-[200px] flex-1 items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30 dark:hover:bg-white/[0.10]">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${m.lightBg} ${m.lightIcon} dark:${m.darkBg} dark:${m.darkIcon}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">{m.label}</p>
                <p className="mt-0.5 truncate text-xl font-black tracking-tight text-gray-900 dark:text-white">{m.value}</p>
                {m.sub && <p className="truncate text-[11px] font-medium text-gray-500 dark:text-gray-300">{m.sub}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <LineChart className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Tendência</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Compra e venda por par</p>
              </div>
            </div>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">7d</span>
          </div>
          <div className="h-[340px]">
            <TrendChart chartData={trendChartData} />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Spread</p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Diferença em MZN</p>
              </div>
            </div>
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">Distribuição</span>
          </div>
          <div className="h-[340px]">
            <DistributionChart chartData={distChartData} />
          </div>
        </div>
      </div>

      {/* Currency Table */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-amber-500" />
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">Cotações Prioritárias</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Base MZN • Dados em tempo real</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:border-amber-700/30 dark:bg-amber-500/15 dark:text-amber-300">
              <Zap className="mr-1 inline-block h-3 w-3" />
              Base: MZN
            </div>
            <ExportButton rows={displayRates.map((r) => ({
              id: r.id, pair: r.target_currency, buy: r.buy_rate, sell: r.sell_rate,
            }))} />
          </div>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-gray-300 border-t-amber-500 dark:border-gray-600 dark:border-t-amber-400" />
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-300">Carregando...</span>
            </div>
          </div>
        ) : displayRates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Wallet className="mb-3 h-12 w-12 text-gray-300 dark:text-gray-600" />
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">Nenhuma taxa de câmbio cadastrada</p>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">Vá para Taxas de Câmbio para adicionar moedas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-amber-500/10">
                  <th className="whitespace-nowrap px-3 py-3 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Moeda</th>
                  <th className="whitespace-nowrap px-3 py-3 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Compra</th>
                  <th className="whitespace-nowrap px-3 py-3 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Venda</th>
                  <th className="whitespace-nowrap px-3 py-3 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Spread</th>
                  <th className="whitespace-nowrap px-3 py-3 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">%</th>
                </tr>
              </thead>
              <tbody>
                {displayRates.map((rate) => {
                  const spread = Number(rate.sell_rate) - Number(rate.buy_rate);
                  const spreadPct = (spread / Number(rate.buy_rate)) * 100;
                  const currency = getCurrency(rate.target_currency);
                  return (
                    <tr key={rate.id} className="border-b border-gray-100 transition-colors duration-150 hover:bg-gray-50 dark:border-amber-500/5 dark:hover:bg-white/[0.04]">
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-base dark:bg-white/5">{currency.flag}</span>
                          <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">{rate.target_currency}</p>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400">{currency.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(rate.buy_rate)}</td>
                      <td className="px-3 py-3.5 text-right font-mono text-sm font-bold text-red-600 dark:text-red-400">{formatCurrency(rate.sell_rate)}</td>
                      <td className="px-3 py-3.5 text-right font-mono text-sm font-bold text-gray-900 dark:text-gray-100">{spread.toFixed(4)}</td>
                      <td className="px-3 py-3.5 text-right">
                        <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          spreadPct > 1
                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}>
                          {spreadPct > 1 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          {spreadPct.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Insights */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
              <LineChart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">Resumo Executivo</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Indicadores consolidados</p>
            </div>
          </div>
          <p className="mb-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            Painel com visão consolidada das moedas prioritárias, spread médio do portfólio e taxas competitivas.
          </p>
          <div className="space-y-2">
            {[
              { label: 'Taxa de actualização', value: 'Em tempo real', lightColor: 'text-blue-700', darkColor: 'text-blue-300', lightBg: 'bg-blue-50', darkBg: 'bg-blue-500/15' },
              { label: 'Pares monitorados', value: `${displayRates.length} activos`, lightColor: 'text-emerald-700', darkColor: 'text-emerald-300', lightBg: 'bg-emerald-50', darkBg: 'bg-emerald-500/15' },
              { label: 'Spread médio', value: `${summary.avgSpread.toFixed(2)}%`, lightColor: 'text-amber-700', darkColor: 'text-amber-300', lightBg: 'bg-amber-50', darkBg: 'bg-amber-500/15' },
            ].map(({ label, value, lightColor, darkColor, lightBg, darkBg }) => (
              <div key={label} className={`flex items-center justify-between rounded-lg ${lightBg} px-3.5 py-2.5 dark:${darkBg}`}>
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{label}</span>
                <span className={`text-xs font-bold ${lightColor} dark:${darkColor}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:shadow-md dark:border-amber-500/15 dark:bg-white/[0.07] dark:shadow-lg dark:shadow-black/10 dark:backdrop-blur-xl dark:hover:border-amber-500/30">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 dark:text-white">Insights</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">Oportunidades imediatas</p>
            </div>
          </div>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-sm">
              <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-amber-500" />
              <span className="text-gray-600 dark:text-gray-300">
                Spread médio de <strong className="text-gray-900 dark:text-white">{summary.avgSpread.toFixed(2)}%</strong> — mercado
                {' '}{summary.avgSpread < 0.7 ? 'estável' : summary.avgSpread < 1.5 ? 'moderado' : 'volátil'}
              </span>
            </li>
            {summary.highestBuy && (
              <li className="flex items-start gap-3 text-sm">
                <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <span className="text-gray-600 dark:text-gray-300">
                  Maior compra: <strong className="text-gray-900 dark:text-white">{summary.highestBuy.target_currency}</strong> a {formatCurrency(summary.highestBuy.buy_rate)}
                </span>
              </li>
            )}
            {summary.highestSpread && (
              <li className="flex items-start gap-3 text-sm">
                <span className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                <span className="text-gray-600 dark:text-gray-300">
                  Maior margem: <strong className="text-gray-900 dark:text-white">{summary.highestSpread.target_currency}</strong> ({summary.highestSpread.spread.toFixed(3)} MZN)
                </span>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
