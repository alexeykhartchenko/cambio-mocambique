import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const DistributionChart = ({ chartData }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(30, 34, 51, 0.98)',
        titleColor: '#f8fafc', bodyColor: '#e2e8f0',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1, padding: 12, cornerRadius: 10,
        titleFont: { size: 13, weight: 600 },
        bodyFont: { size: 12, weight: 500 },
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${ctx.formattedValue} MZN`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 11, weight: 600 }, padding: 6 },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#64748b', font: { size: 11, weight: 500 }, padding: 6, maxTicksLimit: 6 },
        grid: { color: 'rgba(100, 116, 139, 0.1)', drawBorder: false },
      },
    },
    datasets: { bar: { borderRadius: 6, borderSkipped: false, borderWidth: 0 } },
  };

  return <Bar data={chartData} options={options} />;
};

export default DistributionChart;
