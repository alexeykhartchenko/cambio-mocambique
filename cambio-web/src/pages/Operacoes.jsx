import { useState, useEffect, useRef, Fragment, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { operacaoService } from '../services/operacaoService';
import { CURRENCIES, formatCurrency } from '../services/exchangeRateService';
import { OperationType } from '../types/enums';
import {
  Plus, X, Search, ArrowUpDown, TrendingUp, TrendingDown,
  DollarSign, User, FileText, ChevronDown, Check,
  Receipt, Clock, AlertTriangle, Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import toast from 'react-hot-toast';

const getCurrencyFlag = (code) => CURRENCIES.find(c => c.code === code)?.flag || '💱';
const getCurrencyName = (code) => CURRENCIES.find(c => c.code === code)?.name || code;

const CurrencySelect = ({ currencies, value, onChange, rates }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = currencies.filter(c => {
    const s = search.toLowerCase();
    return (
      c.target_currency.toLowerCase().includes(s) ||
      getCurrencyName(c.target_currency).toLowerCase().includes(s)
    );
  });

  const selected = currencies.find(c => c.target_currency === value);
  const selectedInfo = selected ? { flag: getCurrencyFlag(selected.target_currency), name: getCurrencyName(selected.target_currency) } : null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 transition-all ${
          open
            ? 'border-amber-500 ring-4 ring-amber-500/10'
            : value
            ? 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
            : 'border-gray-200 bg-gray-50/50 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800/30'
        }`}
      >
        {selectedInfo ? (
          <>
            <span className="text-2xl">{selectedInfo.flag}</span>
            <div className="flex-1 text-left">
              <span className="font-semibold text-gray-900 dark:text-white">{selected.target_currency}</span>
              <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">{selectedInfo.name}</span>
            </div>
          </>
        ) : (
          <div className="flex-1 text-left">
            <span className="text-gray-400">Selecionar moeda estrangeira</span>
          </div>
        )}
        <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-gray-200/80 bg-white/90 shadow-xl backdrop-blur-xl dark:border-gray-700/50 dark:bg-gray-900/90">
          <div className="border-b border-gray-100 p-2 dark:border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar moeda..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-9"
                autoFocus
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.map(c => {
              const isSelected = c.target_currency === value;
              const rate = rates.find(r => r.target_currency === c.target_currency);
              const info = { flag: getCurrencyFlag(c.target_currency), name: getCurrencyName(c.target_currency) };
              return (
                <button
                  key={c.target_currency}
                  type="button"
                  onClick={() => { onChange(c.target_currency); setOpen(false); setSearch(''); }}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                    isSelected ? 'bg-amber-50 dark:bg-amber-950/50' : 'hover:bg-gray-50/80 dark:hover:bg-gray-800/50'
                  }`}
                >
                  <span className="text-xl">{info.flag}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 dark:text-white">{c.target_currency}</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">{info.name}</span>
                    </div>
                    {rate && (
                      <div className="mt-0.5 flex items-center gap-3">
                        <span className="text-xs text-emerald-600 dark:text-emerald-400">Compra {formatCurrency(rate.buy_rate)}</span>
                        <span className="text-xs text-red-600 dark:text-red-400">Venda {formatCurrency(rate.sell_rate)}</span>
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="h-5 w-5 text-amber-600" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-gray-400">Nenhuma moeda encontrada</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const parseValue = (value) => {
  if (!value) return 0;
  return parseFloat(value.replace(',', '.')) || 0;
};

const Operacoes = () => {
  const { userProfile, isAdmin } = useAuth();
  const { rates } = useExchangeRates();
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [officialRate, setOfficialRate] = useState(null);
  const [formData, setFormData] = useState({
    operationType: OperationType.BUY,
    targetCurrency: '',
    amount: '',
    rateUsed: '',
    clientName: '',
    clientDocument: '',
    notes: ''
  });

  const loadOperations = useCallback(async () => {
    setLoading(true);
    const data = isAdmin ? await operacaoService.getAll() : await operacaoService.getByOperator(userProfile.id);
    setOperations(data);
    setLoading(false);
  }, [isAdmin, userProfile]);

  useEffect(() => { loadOperations(); }, [loadOperations]);

  const activeCurrencies = rates.filter(r => r.is_active !== false);

  const getOfficialRateForOp = (op) => {
    const rate = rates.find(r => r.target_currency === op.target_currency);
    if (!rate) return null;
    return op.operation_type === OperationType.BUY ? rate.buy_rate : rate.sell_rate;
  };

  const isOpRateModified = (op) => {
    const official = getOfficialRateForOp(op);
    if (!official || !op.rate_used) return false;
    return Math.abs(op.rate_used - official) >= 0.01;
  };

  const getOpRateDeviation = (op) => {
    const official = getOfficialRateForOp(op);
    if (!official || !op.rate_used) return 0;
    return ((op.rate_used - official) / official) * 100;
  };

  const getOfficialRate = (currency, type) => {
    const rate = rates.find(r => r.target_currency === currency);
    if (!rate) return null;
    return type === OperationType.BUY ? rate.buy_rate : rate.sell_rate;
  };

  const handleTypeChange = (type) => {
    setFormData(prev => ({ ...prev, operationType: type }));
    if (formData.targetCurrency) {
      const official = getOfficialRate(formData.targetCurrency, type);
      setOfficialRate(official);
      if (official) setFormData(prev => ({ ...prev, rateUsed: formatCurrency(official) }));
    }
  };

  const handleCurrencyChange = (code) => {
    setFormData(prev => ({ ...prev, targetCurrency: code }));
    if (code) {
      const official = getOfficialRate(code, formData.operationType);
      setOfficialRate(official);
      if (official) setFormData(prev => ({ ...prev, rateUsed: formatCurrency(official) }));
    }
  };

  const handleNumericInput = (field) => (value) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (!numbers) { setFormData(prev => ({ ...prev, [field]: '' })); return; }
    const numValue = parseInt(numbers, 10);
    const integerPart = Math.floor(numValue / 100);
    const decimalPart = numValue % 100;
    setFormData(prev => ({ ...prev, [field]: `${integerPart},${decimalPart.toString().padStart(2, '0')}` }));
  };

  const isBuy = formData.operationType === OperationType.BUY;
  const rateModified = officialRate !== null && parseValue(formData.rateUsed) !== officialRate;

  const calculateTotal = () => {
    const amount = parseValue(formData.amount);
    const rate = parseValue(formData.rateUsed);
    return amount * rate;
  };

  const resetForm = () => {
    setFormData({ operationType: OperationType.BUY, targetCurrency: '', amount: '', rateUsed: '', clientName: '', clientDocument: '', notes: '' });
    setOfficialRate(null);
  };

  const openModal = () => { resetForm(); setShowModal(true); };
  const closeModal = () => { setShowModal(false); resetForm(); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = parseValue(formData.amount);
    const rate = parseValue(formData.rateUsed);
    if (!formData.targetCurrency) { toast.error('Selecione uma moeda'); return; }
    if (amount <= 0) { toast.error('O valor deve ser maior que zero'); return; }
    if (rate <= 0) { toast.error('A taxa deve ser maior que zero'); return; }

    setSubmitting(true);
    const result = await operacaoService.create({
      operationType: formData.operationType,
      baseCurrency: 'MZN',
      targetCurrency: formData.targetCurrency,
      amount,
      rateUsed: rate,
      totalAmount: calculateTotal(),
      clientName: formData.clientName,
      clientDocument: formData.clientDocument,
      notes: formData.notes,
      userId: userProfile.id,
      userName: userProfile.name
    });
    setSubmitting(false);

    if (result.success) {
      toast.success('Operação registada com sucesso');
      closeModal();
      await loadOperations();
    } else {
      toast.error('Erro ao registar operação: ' + result.error);
    }
  };

  const filteredOps = operations.filter(op => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return op.target_currency?.toLowerCase().includes(s) || op.client_name?.toLowerCase().includes(s) || op.operator_name?.toLowerCase().includes(s);
  });

  const totalCompra = filteredOps.filter(op => op.operation_type === OperationType.BUY).reduce((sum, op) => sum + (op.total_amount || 0), 0);
  const totalVenda = filteredOps.filter(op => op.operation_type === OperationType.SELL).reduce((sum, op) => sum + (op.total_amount || 0), 0);
  const qtdOperacoes = filteredOps.length;

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">Operações de Câmbio</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Registo de compra e venda de moeda estrangeira</p>
        </div>
        <button onClick={openModal} className="btn-gold mt-4 sm:mt-0">
          <Plus className="h-5 w-5" />
          Nova Operação
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50/80 p-3 dark:bg-blue-900/20">
              <Receipt className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total de Operações</p>
              <p className="mt-0.5 text-2xl font-bold text-gray-900 dark:text-white">{qtdOperacoes}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-emerald-50/80 p-3 dark:bg-emerald-900/20">
              <TrendingDown className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Compra</p>
              <p className="mt-0.5 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalCompra)} MZN</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-gray-200/80 bg-white/60 p-5 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-red-50/80 p-3 dark:bg-red-900/20">
              <TrendingUp className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Venda</p>
              <p className="mt-0.5 text-2xl font-bold text-red-600 dark:text-red-400">{formatCurrency(totalVenda)} MZN</p>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white/60 shadow-sm backdrop-blur-xl dark:border-gray-800/50 dark:bg-gray-900/60">
        <div className="border-b border-gray-200/80 p-5 dark:border-gray-800/50">
          <div className="flex items-center gap-4">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por moeda, cliente ou operador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-11"
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-gray-50/80 px-3 py-2 text-sm text-gray-500 dark:bg-gray-800/50 dark:text-gray-400">
              <ArrowUpDown className="h-4 w-4" />
              <span className="font-medium">{filteredOps.length}</span>
              <span className="hidden sm:inline">operações</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
              <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-gray-200 border-t-amber-500 dark:border-gray-700" />
              <span className="text-sm font-medium">Carregando...</span>
            </div>
          </div>
        ) : filteredOps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200/80 dark:border-gray-800/50">
                  {['', 'Data/Hora', 'Tipo', 'Moeda', 'Valor', 'Taxa', 'Total (MZN)', 'Cliente', 'Operador'].map(h => (
                    <th key={h} className={`whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ${['Valor', 'Taxa', 'Total (MZN)'].includes(h) ? 'text-right' : 'text-left'} ${h === '' ? 'w-10' : ''}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOps.map((op, idx) => {
                  const isExpanded = expandedId === op.id;
                  return (
                    <Fragment key={op.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : op.id)}
                        className={`cursor-pointer border-b border-gray-100 transition-colors duration-150 dark:border-gray-800 ${
                          idx % 2 === 0 ? 'bg-white/40 dark:bg-gray-900/40' : 'bg-white/20 dark:bg-gray-900/20'
                        } ${isExpanded ? 'bg-amber-50/40 dark:bg-amber-950/30' : 'hover:bg-gray-50/80 dark:hover:bg-gray-800/40'}`}
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <Clock className="h-3.5 w-3.5 text-gray-400" />
                            {op.created_at ? format(op.created_at, "dd/MM/yyyy HH:mm", { locale: pt }) : '-'}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {op.operation_type === OperationType.BUY ? (
                            <span className="badge-green">
                              <TrendingDown className="h-3 w-3" />
                              Compra
                            </span>
                          ) : (
                            <span className="badge-red">
                              <TrendingUp className="h-3 w-3" />
                              Venda
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg">{getCurrencyFlag(op.target_currency)}</span>
                            <span className="font-semibold text-gray-900 dark:text-white">{op.target_currency}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-gray-900 dark:text-white">{formatCurrency(op.amount)}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-gray-600 dark:text-gray-400">{formatCurrency(op.rate_used)}</span>
                            {isOpRateModified(op) && (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30" title={`Taxa fora do padrão (${getOpRateDeviation(op).toFixed(2)}%)`}>
                                <AlertTriangle className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-gray-900 dark:text-white">{formatCurrency(op.total_amount)}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{op.client_name || <span className="text-gray-300 dark:text-gray-600">—</span>}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{op.operator_name || <span className="text-gray-300 dark:text-gray-600">—</span>}</td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${op.id}-detail`} className="border-b border-gray-100 bg-gray-50/60 dark:border-gray-800 dark:bg-gray-800/30">
                          <td colSpan={9} className="p-0">
                            <div className="animate-slide-down px-16 py-5">
                              <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Tipo</p>
                                  <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900 dark:text-white">
                                    {op.operation_type === OperationType.BUY ? <><TrendingDown className="h-4 w-4 text-emerald-600" /> Compra</> : <><TrendingUp className="h-4 w-4 text-red-600" /> Venda</>}
                                  </p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Par</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">{getCurrencyFlag(op.target_currency)} MZN / {op.target_currency}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Valor</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(op.amount)} {op.target_currency}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Taxa Aplicada</p>
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(op.rate_used)} MZN</p>
                                    {isOpRateModified(op) && (
                                      <span className="flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                        <AlertTriangle className="h-3 w-3" />
                                        {getOpRateDeviation(op).toFixed(2)}%
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Taxa Oficial</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {getOfficialRateForOp(op) ? `${formatCurrency(getOfficialRateForOp(op))} MZN` : <span className="text-gray-300 dark:text-gray-600">—</span>}
                                  </p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Total (MZN)</p>
                                  <p className="text-sm font-bold text-amber-700 dark:text-amber-300">{formatCurrency(op.total_amount)}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Operador</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">{op.operator_name || <span className="text-gray-300 dark:text-gray-600">—</span>}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Cliente</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">{op.client_name || <span className="text-gray-300 dark:text-gray-600">—</span>}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Documento</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">{op.client_document || <span className="text-gray-300 dark:text-gray-600">—</span>}</p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Data</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {op.created_at ? format(op.created_at, "dd/MM/yyyy", { locale: pt }) : '-'}
                                  </p>
                                </div>
                                <div>
                                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">Hora</p>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {op.created_at ? format(op.created_at, "HH:mm", { locale: pt }) : '-'}
                                  </p>
                                </div>
                              </div>
                              {op.notes && (
                                <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-700">
                                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">Observações</p>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">{op.notes}</p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
              <DollarSign className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {searchTerm ? 'Nenhuma operação encontrada' : 'Nenhuma operação registada'}
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm ? 'Tente ajustar os termos da busca.' : 'Registe a primeira operação de compra ou venda de moeda estrangeira.'}
            </p>
            {!searchTerm && (
              <button onClick={openModal} className="btn-gold mt-6">
                <Plus className="h-5 w-5" />
                Registar Primeira Operação
              </button>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md" onClick={closeModal}>
          <div className="relative w-full max-w-2xl animate-fade-in rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Registar Operação</h2>
                <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">Preencha os dados da operação de câmbio</p>
              </div>
              <button onClick={closeModal} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:text-gray-400 dark:hover:bg-gray-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-6 px-6 py-5">
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de Operação</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleTypeChange(OperationType.BUY)}
                      className={`flex flex-1 items-center justify-center gap-2.5 rounded-2xl border-2 px-4 py-3.5 transition-all ${
                        isBuy
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm dark:border-emerald-400 dark:bg-emerald-900/20 dark:text-emerald-300'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <TrendingDown className={`h-5 w-5 ${isBuy ? 'text-emerald-600 dark:text-emerald-400' : ''}`} />
                      <span className="font-semibold">Compra</span>
                      {isBuy && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">O câmbio compra</span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange(OperationType.SELL)}
                      className={`flex flex-1 items-center justify-center gap-2.5 rounded-2xl border-2 px-4 py-3.5 transition-all ${
                        !isBuy
                          ? 'border-red-500 bg-red-50 text-red-700 shadow-sm dark:border-red-400 dark:bg-red-900/20 dark:text-red-300'
                          : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      <TrendingUp className={`h-5 w-5 ${!isBuy ? 'text-red-600 dark:text-red-400' : ''}`} />
                      <span className="font-semibold">Venda</span>
                      {!isBuy && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">O câmbio vende</span>}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Moeda Estrangeira <span className="text-red-500">*</span>
                  </label>
                  <CurrencySelect currencies={activeCurrencies} value={formData.targetCurrency} onChange={handleCurrencyChange} rates={rates} />
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Valor na Moeda <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.amount}
                        onChange={(e) => handleNumericInput('amount')(e.target.value)}
                        className="input pr-14"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium uppercase text-gray-400">
                        {formData.targetCurrency || 'moeda'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Taxa de {isBuy ? 'Compra' : 'Venda'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formData.rateUsed}
                        onChange={(e) => handleNumericInput('rateUsed')(e.target.value)}
                        className="input pr-12"
                        placeholder="0,00"
                        required
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">MZN</span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Total em MZN</label>
                    <div className="flex h-[50px] items-center rounded-2xl border-2 border-amber-100 bg-gradient-to-br from-amber-50 to-amber-50/50 px-4 text-xl font-bold text-amber-700 dark:border-amber-800 dark:from-amber-950/50 dark:to-amber-950/30 dark:text-amber-300">
                      {formData.amount && formData.rateUsed && parseValue(formData.amount) > 0
                        ? `${formatCurrency(calculateTotal())} MZN`
                        : <span className="text-base font-normal text-gray-300 dark:text-gray-600">0,00 MZN</span>}
                    </div>
                  </div>
                </div>

                {rateModified && (
                  <div className="rounded-2xl border border-amber-200 bg-white shadow-sm dark:border-amber-800 dark:bg-gray-800/50">
                    <div className="flex items-center gap-2.5 border-b border-amber-100 bg-gradient-to-r from-amber-50 to-white px-4 py-2.5 dark:border-amber-800 dark:from-amber-950/30 dark:to-gray-800/50">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">Taxa fora do padrão</span>
                    </div>
                    <div className="px-4 py-3">
                      <div className="flex items-center gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-brand-400" />
                              <span className="text-xs text-gray-500 dark:text-gray-400">Taxa oficial ({isBuy ? 'compra' : 'venda'})</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(officialRate)} MZN</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full bg-amber-400" />
                              <span className="text-xs text-gray-500 dark:text-gray-400">Taxa inserida</span>
                            </div>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(parseValue(formData.rateUsed))} MZN</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-gray-50 px-5 py-3 dark:border-gray-700 dark:bg-gray-800/50">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Diferença</span>
                          <span className={`mt-0.5 text-lg font-bold ${
                            Math.abs(parseValue(formData.rateUsed) - officialRate) / officialRate > 0.05
                              ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                          }`}>
                            {((parseValue(formData.rateUsed) - officialRate) / officialRate * 100).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-6 dark:border-gray-800">
                  <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    <User className="h-4 w-4 text-gray-400" />
                    Informações do Cliente <span className="text-xs font-normal text-gray-400">(opcional)</span>
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">Nome do Cliente</label>
                      <div className="input-icon">
                        <User className="icon" />
                        <input
                          type="text"
                          value={formData.clientName}
                          onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                          className="input pl-10"
                          placeholder="Nome completo"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">Documento</label>
                      <div className="input-icon">
                        <FileText className="icon" />
                        <input
                          type="text"
                          value={formData.clientDocument}
                          onChange={(e) => setFormData(prev => ({ ...prev, clientDocument: e.target.value }))}
                          className="input pl-10"
                          placeholder="BI / Passaporte"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-600 dark:text-gray-400">Observações</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    className="input resize-none"
                    placeholder="Informações adicionais sobre a operação (opcional)"
                    rows={2}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" disabled={submitting} className="btn-gradient flex-1">
                  {submitting ? (
                    <><Loader2 className="h-5 w-5 animate-spin" /> Registando...</>
                  ) : (
                    <><Check className="h-5 w-5" /> Registar Operação</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Operacoes;
