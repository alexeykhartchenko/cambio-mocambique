import { useState, useEffect, useRef, Fragment } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { operacaoService } from '../services/operacaoService';
import { CURRENCIES, formatCurrency } from '../services/exchangeRateService';
import { OperationType } from '../types/enums';
import {
  Plus, X, Search, ArrowUpDown, TrendingUp, TrendingDown,
  DollarSign, User, FileText, ChevronDown, Check,
  Banknote, Receipt, Calendar, Clock, Percent, AlertTriangle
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
    const info = { name: getCurrencyName(c.target_currency) };
    const s = search.toLowerCase();
    return (
      c.target_currency.toLowerCase().includes(s) ||
      info.name.toLowerCase().includes(s)
    );
  });

  const selected = currencies.find(c => c.target_currency === value);
  const selectedInfo = selected ? { flag: getCurrencyFlag(selected.target_currency), name: getCurrencyName(selected.target_currency) } : null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex items-center gap-3 px-4 py-3 border-2 rounded-xl transition-all ${
          open
            ? 'border-blue-500 ring-4 ring-blue-50'
            : value
            ? 'border-gray-200 hover:border-gray-300'
            : 'border-gray-200 hover:border-gray-300 bg-gray-50/50'
        }`}
      >
        {selectedInfo ? (
          <>
            <span className="text-2xl">{selectedInfo.flag}</span>
            <div className="flex-1 text-left">
              <span className="font-semibold text-gray-900">{selected.target_currency}</span>
              <span className="ml-2 text-sm text-gray-500">{selectedInfo.name}</span>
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
        <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-72 overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar moeda..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
            </div>
          </div>
          <div className="overflow-y-auto max-h-52">
              {filtered.map(c => {
                  const info = { flag: getCurrencyFlag(c.target_currency), name: getCurrencyName(c.target_currency) };
              const isSelected = c.target_currency === value;
              const rate = rates.find(r => r.target_currency === c.target_currency);
              return (
                <button
                  key={c.target_currency}
                  type="button"
                  onClick={() => { onChange(c.target_currency); setOpen(false); setSearch(''); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-xl">{info.flag}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{c.target_currency}</span>
                      <span className="text-sm text-gray-500">{info.name}</span>
                    </div>
                    {rate && (
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-green-600">Compra {formatCurrency(rate.buy_rate)}</span>
                        <span className="text-xs text-red-600">Venda {formatCurrency(rate.sell_rate)}</span>
                      </div>
                    )}
                  </div>
                  {isSelected && <Check className="h-5 w-5 text-blue-600" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="px-4 py-8 text-center text-gray-400 text-sm">
                Nenhuma moeda encontrada
              </div>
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

  const loadOperations = async () => {
    setLoading(true);
    const data = isAdmin
      ? await operacaoService.getAll()
      : await operacaoService.getByOperator(userProfile.id);
    setOperations(data);
    setLoading(false);
  };

  useEffect(() => { loadOperations(); }, []);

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
      if (official) {
        setFormData(prev => ({ ...prev, operationType: type, rateUsed: formatCurrency(official) }));
      }
    }
  };

  const handleCurrencyChange = (code) => {
    setFormData(prev => ({ ...prev, targetCurrency: code }));
    if (code) {
      const official = getOfficialRate(code, formData.operationType);
      setOfficialRate(official);
      if (official) {
        setFormData(prev => ({ ...prev, targetCurrency: code, rateUsed: formatCurrency(official) }));
      }
    }
  };

  const handleNumericInput = (field) => (value) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (!numbers) {
      setFormData(prev => ({ ...prev, [field]: '' }));
      return;
    }
    const numValue = parseInt(numbers, 10);
    const integerPart = Math.floor(numValue / 100);
    const decimalPart = numValue % 100;
    const formatted = `${integerPart},${decimalPart.toString().padStart(2, '0')}`;
    setFormData(prev => ({ ...prev, [field]: formatted }));
  };

  const isBuy = formData.operationType === OperationType.BUY;
  const rateModified = officialRate !== null && parseValue(formData.rateUsed) !== officialRate;

  const calculateTotal = () => {
    const amount = parseValue(formData.amount);
    const rate = parseValue(formData.rateUsed);
    return amount * rate;
  };

  const resetForm = () => {
    setFormData({
      operationType: OperationType.BUY,
      targetCurrency: '',
      amount: '',
      rateUsed: '',
      clientName: '',
      clientDocument: '',
      notes: ''
    });
    setOfficialRate(null);
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = parseValue(formData.amount);
    const rate = parseValue(formData.rateUsed);

    if (!formData.targetCurrency) {
      toast.error('Selecione uma moeda');
      return;
    }
    if (amount <= 0) {
      toast.error('O valor deve ser maior que zero');
      return;
    }
    if (rate <= 0) {
      toast.error('A taxa deve ser maior que zero');
      return;
    }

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
    return (
      op.target_currency?.toLowerCase().includes(s) ||
      op.client_name?.toLowerCase().includes(s) ||
      op.operator_name?.toLowerCase().includes(s)
    );
  });

  const totalCompra = filteredOps
    .filter(op => op.operation_type === OperationType.BUY)
    .reduce((sum, op) => sum + (op.total_amount || 0), 0);

  const totalVenda = filteredOps
    .filter(op => op.operation_type === OperationType.SELL)
    .reduce((sum, op) => sum + (op.total_amount || 0), 0);

  const qtdOperacoes = filteredOps.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Operações de Câmbio</h1>
          <p className="text-gray-500 mt-1.5 flex items-center gap-2">
            <Banknote className="h-4 w-4" />
            Registo de compra e venda de moeda estrangeira
          </p>
        </div>
        <button
          onClick={openModal}
          className="flex items-center gap-2.5 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium"
        >
          <Plus className="h-5 w-5" />
          Nova Operação
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <Receipt className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total de Operações</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">{qtdOperacoes}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-xl">
              <TrendingDown className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Compra</p>
              <p className="text-2xl font-bold text-green-600 mt-0.5">{formatCurrency(totalCompra)} MZN</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-50 rounded-xl">
              <TrendingUp className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Venda</p>
              <p className="text-2xl font-bold text-red-600 mt-0.5">{formatCurrency(totalVenda)} MZN</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por moeda, cliente ou operador..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-colors"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-xl">
              <ArrowUpDown className="h-4 w-4" />
              <span className="font-medium">{filteredOps.length}</span>
              <span>operações</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-gray-100 border-t-blue-600"></div>
            </div>
          </div>
        ) : filteredOps.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  {['', 'Data/Hora', 'Tipo', 'Moeda', 'Valor', 'Taxa', 'Total (MZN)', 'Cliente', 'Operador'].map(h => (
                    <th key={h} className={`text-nowrap py-4 px-4 text-xs font-semibold uppercase tracking-wider ${
                      ['Valor', 'Taxa', 'Total (MZN)'].includes(h) ? 'text-right' : 'text-left'
                    } text-gray-500 ${h === '' ? 'w-10' : ''}`}>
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
                        className={`border-b border-gray-50 transition-all cursor-pointer ${
                          idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                        } ${isExpanded ? 'bg-blue-50/40 shadow-inner' : 'hover:bg-gray-50/80'}`}
                      >
                        <td className="py-4 px-4">
                          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`} />
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="h-3.5 w-3.5 text-gray-400" />
                            {op.created_at ? format(op.created_at, "dd/MM/yyyy HH:mm", { locale: pt }) : '-'}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          {op.operation_type === OperationType.BUY ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-xl text-xs font-semibold">
                              <TrendingDown className="h-3 w-3" />
                              Compra
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-xl text-xs font-semibold">
                              <TrendingUp className="h-3 w-3" />
                              Venda
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="text-lg">{getCurrencyFlag(op.target_currency)}</span>
                            <span className="font-semibold text-gray-900">{op.target_currency}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-medium text-gray-900">{formatCurrency(op.amount)}</td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-gray-600">{formatCurrency(op.rate_used)}</span>
                            {isOpRateModified(op) && (
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100" title={`Taxa fora do padrão (${getOpRateDeviation(op).toFixed(2)}%)`}>
                                <AlertTriangle className="h-3 w-3 text-amber-600" />
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-bold text-gray-900">{formatCurrency(op.total_amount)}</td>
                        <td className="py-4 px-4 text-sm text-gray-600">{op.client_name || <span className="text-gray-300">—</span>}</td>
                        <td className="py-4 px-4 text-sm text-gray-500">{op.operator_name || <span className="text-gray-300">—</span>}</td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${op.id}-detail`} className="bg-gray-50/60 border-b border-gray-100">
                          <td colSpan={9} className="p-0">
                            <div className="animate-slideDown px-16 py-5 space-y-4">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Tipo</p>
                                  <p className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                                    {op.operation_type === OperationType.BUY ? (
                                      <><TrendingDown className="h-4 w-4 text-green-600" /> Compra</>
                                    ) : (
                                      <><TrendingUp className="h-4 w-4 text-red-600" /> Venda</>
                                    )}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Par</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {getCurrencyFlag(op.target_currency)} MZN / {op.target_currency}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Valor</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {formatCurrency(op.amount)} {op.target_currency}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Taxa Aplicada</p>
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium text-gray-900">{formatCurrency(op.rate_used)} MZN</p>
                                    {isOpRateModified(op) && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium">
                                        <AlertTriangle className="h-3 w-3" />
                                        {getOpRateDeviation(op).toFixed(2)}%
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Taxa Oficial</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {getOfficialRateForOp(op)
                                      ? `${formatCurrency(getOfficialRateForOp(op))} MZN`
                                      : <span className="text-gray-300">—</span>
                                    }
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Total (MZN)</p>
                                  <p className="text-sm font-bold text-blue-700">{formatCurrency(op.total_amount)}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Operador</p>
                                  <p className="text-sm font-medium text-gray-900">{op.operator_name || <span className="text-gray-300">—</span>}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Cliente</p>
                                  <p className="text-sm font-medium text-gray-900">{op.client_name || <span className="text-gray-300">—</span>}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Documento</p>
                                  <p className="text-sm font-medium text-gray-900">{op.client_document || <span className="text-gray-300">—</span>}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Data</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {op.created_at ? format(op.created_at, "dd/MM/yyyy", { locale: pt }) : '-'}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">Hora</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {op.created_at ? format(op.created_at, "HH:mm", { locale: pt }) : '-'}
                                  </p>
                                </div>
                              </div>
                              {(op.notes) && (
                                <div className="border-t border-gray-200 pt-3">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1.5">Observações</p>
                                  <p className="text-sm text-gray-700">{op.notes}</p>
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
          <div className="text-center py-20 px-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-2xl mb-5">
              <DollarSign className="h-8 w-8 text-gray-300" />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-1">
              {searchTerm ? 'Nenhuma operação encontrada' : 'Nenhuma operação registada'}
            </p>
            <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
              {searchTerm
                ? 'Tente ajustar os termos da busca.'
                : 'Registe a primeira operação de compra ou venda de moeda estrangeira.'}
            </p>
            {!searchTerm && (
              <button
                onClick={openModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium"
              >
                <Plus className="h-5 w-5" />
                Registar Primeira Operação
              </button>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in">
            <div className="sticky top-0 z-10 bg-white rounded-t-3xl border-b border-gray-100 px-8 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Registar Operação</h2>
                <p className="text-sm text-gray-500 mt-0.5">Preencha os dados da operação de câmbio</p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-6 space-y-7">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Tipo de Operação
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleTypeChange(OperationType.BUY)}
                    className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 ${
                      isBuy
                        ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <TrendingDown className={`h-5 w-5 ${isBuy ? 'text-green-600' : ''}`} />
                    <span className="font-semibold">Compra</span>
                    {isBuy && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        O cambio compra
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange(OperationType.SELL)}
                    className={`flex-1 flex items-center justify-center gap-2.5 px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 ${
                      !isBuy
                        ? 'border-red-500 bg-red-50 text-red-700 shadow-sm'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <TrendingUp className={`h-5 w-5 ${!isBuy ? 'text-red-600' : ''}`} />
                    <span className="font-semibold">Venda</span>
                    {!isBuy && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                        O cambio vende
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Moeda Estrangeira <span className="text-red-500">*</span>
                </label>
                <CurrencySelect
                  currencies={activeCurrencies}
                  value={formData.targetCurrency}
                  onChange={handleCurrencyChange}
                  rates={rates}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor na Moeda <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.amount}
                      onChange={(e) => handleNumericInput('amount')(e.target.value)}
                      className="w-full px-4 py-3 pr-14 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all bg-white"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400 uppercase">
                      {formData.targetCurrency || 'moeda'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Taxa de {isBuy ? 'Compra' : 'Venda'} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={formData.rateUsed}
                      onChange={(e) => handleNumericInput('rateUsed')(e.target.value)}
                      className="w-full px-4 py-3 pr-12 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all bg-white"
                      placeholder="0,00"
                      required
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">
                      MZN
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total em MZN
                  </label>
                  <div className="w-full px-4 py-3 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-100 rounded-xl text-gray-900 font-bold text-xl flex items-center h-[50px]">
                    {formData.amount && formData.rateUsed && parseValue(formData.amount) > 0
                      ? <span className="text-blue-700">{formatCurrency(calculateTotal())} MZN</span>
                      : <span className="text-gray-300 font-normal text-base">0,00 MZN</span>
                    }
                  </div>
                </div>
              </div>

              {rateModified && (
                <div className="rounded-xl border border-amber-200 bg-white shadow-sm">
                  <div className="flex items-center gap-2.5 px-4 py-2.5 bg-gradient-to-r from-amber-50 to-white border-b border-amber-100 rounded-t-xl">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    </div>
                    <span className="text-sm font-semibold text-amber-800">Taxa fora do padrão</span>
                  </div>
                  <div className="px-4 py-3">
                    <div className="flex items-center gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-400" />
                            <span className="text-xs text-gray-500">Taxa oficial ({isBuy ? 'compra' : 'venda'})</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{formatCurrency(officialRate)} MZN</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="text-xs text-gray-500">Taxa inserida</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{formatCurrency(parseValue(formData.rateUsed))} MZN</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center justify-center px-5 py-3 bg-gray-50 rounded-xl border border-gray-100">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Diferença</span>
                        <span className={`text-lg font-bold mt-0.5 ${
                          Math.abs(parseValue(formData.rateUsed) - officialRate) / officialRate > 0.05
                            ? 'text-red-600'
                            : 'text-amber-600'
                        }`}>
                          {((parseValue(formData.rateUsed) - officialRate) / officialRate * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  Informações do Cliente <span className="text-xs font-normal text-gray-400">(opcional)</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">Nome do Cliente</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        value={formData.clientName}
                        onChange={(e) => setFormData(prev => ({ ...prev, clientName: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all bg-white"
                        placeholder="Nome completo"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1.5">Documento</label>
                    <div className="relative">
                      <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        value={formData.clientDocument}
                        onChange={(e) => setFormData(prev => ({ ...prev, clientDocument: e.target.value }))}
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all bg-white"
                        placeholder="BI / Passaporte"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1.5">Observações</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 transition-all bg-white resize-none"
                  placeholder="Informações adicionais sobre a operação (opcional)"
                  rows={2}
                />
              </div>

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg shadow-blue-200 hover:shadow-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-[3px] border-white/30 border-t-white"></div>
                      <span>Registando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-5 w-5" />
                      <span>Registar Operação</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; max-height: 0; }
          to { opacity: 1; max-height: 400px; }
        }
        .animate-in {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideDown {
          animation: slideDown 0.25s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Operacoes;
