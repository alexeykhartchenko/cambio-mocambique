import { useEffect, useState } from 'react';
import { useExchangeRates } from '../contexts/ExchangeRateContext';
import { useAuth } from '../contexts/AuthContext';
import { CURRENCIES, formatCurrency } from '../services/exchangeRateService';
import {
  TrendingUp,
  DollarSign,
  Clock,
  AlertCircle
} from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Dashboard = () => {
  const { rates, loading, lastUpdate } = useExchangeRates();
  const { userProfile } = useAuth();
  const [stats, setStats] = useState({
    totalRates: 0,
    avgSpread: 0
  });

  const getCurrencyInfo = (code) => {
    return CURRENCIES.find(c => c.code === code) || { code, name: code, flag: '🏳️' };
  };

  useEffect(() => {
    if (rates.length > 0) {
      const spreads = rates
        .filter(r => r.buy_rate && r.sell_rate)
        .map(r => ((r.sell_rate - r.buy_rate) / r.buy_rate * 100));
      const avgSpread = spreads.length > 0 
        ? spreads.reduce((a, b) => a + b, 0) / spreads.length 
        : 0;
      
      setStats({
        totalRates: rates.length,
        avgSpread: avgSpread
      });
    }
  }, [rates]);

  const priorityCurrencies = ['USD', 'ZAR', 'EUR', 'BRL', 'GBP'];
  const displayRates = rates.filter(r => priorityCurrencies.includes(r.target_currency));

  const chartData = {
    labels: displayRates.map(r => r.target_currency),
    datasets: [
      {
        label: 'Compra',
        data: displayRates.map(r => r.buy_rate),
        borderColor: 'rgb(34, 197, 94)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4
      },
      {
        label: 'Venda',
        data: displayRates.map(r => r.sell_rate),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      },
      title: {
        display: true,
        text: 'Taxas de Câmbio Atuais (MZN)'
      }
    },
    scales: {
      y: {
        beginAtZero: false
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Bem-vindo, {userProfile?.name || 'Usuário'}
          </p>
        </div>
      </div>

      {lastUpdate && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center">
          <Clock className="h-5 w-5 text-blue-600 mr-3" />
          <div>
            <p className="text-sm font-medium text-blue-900">Última atualização</p>
            <p className="text-sm text-blue-700">
              {format(new Date(lastUpdate), "dd 'de' MMMM 'às' HH:mm", { locale: pt })}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total de Moedas</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalRates}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Spread Médio</p>
              <p className="text-3xl font-bold text-purple-600">{stats.avgSpread.toFixed(2)}%</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Moeda Base</p>
              <p className="text-3xl font-bold text-gray-900">MZN</p>
            </div>
            <div className="bg-gray-100 p-3 rounded-lg">
              <span className="text-2xl">🇲🇿</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Taxas Principais</h2>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : displayRates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {displayRates.map((rate) => {
              const currency = getCurrencyInfo(rate.target_currency);
              return (
                <div
                  key={rate.id}
                  className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{currency.flag}</span>
                    <span className="text-sm font-medium text-gray-600">{rate.target_currency}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-green-600">Compra</span>
                      <span className="text-lg font-bold text-green-600">
                        {formatCurrency(rate.buy_rate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-red-600">Venda</span>
                      <span className="text-lg font-bold text-red-600">
                        {formatCurrency(rate.sell_rate)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <DollarSign className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>Nenhuma taxa de câmbio cadastrada</p>
            <p className="text-sm mt-2">Acesse "Taxas de Câmbio" para adicionar manualmente</p>
          </div>
        )}
      </div>

      {displayRates.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Visualização Gráfica</h2>
          <Line data={chartData} options={chartOptions} />
        </div>
      )}

      {rates.length === 0 && !loading && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start">
          <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-900">Nenhuma taxa cadastrada</p>
            <p className="text-sm text-yellow-700 mt-1">
              Acesse o menu "Taxas de Câmbio" para adicionar as taxas manualmente.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
