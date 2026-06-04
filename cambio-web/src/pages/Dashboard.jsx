import { useEffect, useState } from 'react';
import { useExchangeRates } from '../../contexts/ExchangeRateContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  RefreshCw,
  Clock,
  AlertCircle,
  CheckCircle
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
  const { rates, loading, lastUpdate, fetchAndUpdateFromAPI } = useExchangeRates();
  const { userProfile } = useAuth();
  const [stats, setStats] = useState({
    totalRates: 0,
    apiRates: 0,
    manualRates: 0
  });

  useEffect(() => {
    if (rates.length > 0) {
      setStats({
        totalRates: rates.length,
        apiRates: rates.filter(r => r.source === 'api').length,
        manualRates: rates.filter(r => r.source === 'manual').length
      });
    }
  }, [rates]);

  const handleRefresh = async () => {
    await fetchAndUpdateFromAPI();
  };

  const priorityCurrencies = ['USD', 'ZAR', 'EUR', 'BRL', 'GBP'];
  const displayRates = rates.filter(r => priorityCurrencies.includes(r.target_currency));

  const chartData = {
    labels: displayRates.map(r => r.target_currency),
    datasets: [
      {
        label: 'Taxa de Câmbio',
        data: displayRates.map(r => r.rate),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false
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
        {(userProfile?.role === 'admin' || userProfile?.role === 'operator') && (
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            <RefreshCw className={`mr-2 h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
            Atualizar Taxas
          </button>
        )}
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
              <p className="text-sm text-gray-600 mb-1">Total de Taxas</p>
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
              <p className="text-sm text-gray-600 mb-1">Taxas via API</p>
              <p className="text-3xl font-bold text-green-600">{stats.apiRates}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Taxas Manuais</p>
              <p className="text-3xl font-bold text-orange-600">{stats.manualRates}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Taxas Principais</h2>
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : displayRates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {displayRates.map((rate) => (
              <div
                key={rate.id}
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">{rate.target_currency}</span>
                  {rate.source === 'api' ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                  )}
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {rate.rate.toFixed(2)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  MZN/{rate.target_currency}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <DollarSign className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>Nenhuma taxa de câmbio cadastrada</p>
            <p className="text-sm mt-2">Clique em "Atualizar Taxas" para buscar da API</p>
          </div>
        )}
      </div>

      {displayRates.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Visualização Gráfica</h2>
          <Line data={chartData} options={chartOptions} />
        </div>
      )}
    </div>
  );
};

export default Dashboard;
