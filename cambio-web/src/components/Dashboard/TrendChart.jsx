import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const TrendChart = ({ chartData }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          boxWidth: 12, boxHeight: 12, padding: 16,
          usePointStyle: true, pointStyle: 'circle',
          font: { size: 11, weight: 600 },
          color: '#94a3b8',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(30, 34, 51, 0.98)',
        titleColor: '#f8fafc', bodyColor: '#e2e8f0',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1, padding: 12, cornerRadius: 10,
        titleFont: { size: 13, weight: 600 },
        bodyFont: { size: 12, weight: 500 },
        usePointStyle: true,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${ctx.formattedValue} MZN`,
          afterLabel: (ctx) => {
            if (ctx.datasetIndex === 1) {
              const buy = ctx.chart.data.datasets[0].data[ctx.dataIndex];
              return `Spread: ${(ctx.parsed.y - buy).toFixed(4)} MZN`;
            }
            return '';
          },
        },
      },
    },
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 11, weight: 500 }, padding: 6 },
        grid: { color: 'rgba(100, 116, 139, 0.1)', drawBorder: false },
      },
      y: {
        beginAtZero: false,
        ticks: { color: '#64748b', font: { size: 11, weight: 500 }, padding: 6, maxTicksLimit: 6 },
        grid: { color: 'rgba(100, 116, 139, 0.1)', drawBorder: false },
      },
    },
  };

  return <Line data={chartData} options={options} />;
};

export default TrendChart;
