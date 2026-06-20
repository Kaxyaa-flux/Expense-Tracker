import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useThemeColors } from '../../hooks/useThemeColors';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export function LineChart({ data }) {
  const colors = useThemeColors();

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.surface,
        titleColor: colors.textPrimary,
        bodyColor: colors.textSecondary,
        borderColor: colors.border,
        borderWidth: 1,
        padding: 12,
        usePointStyle: true,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        min: 0,
        grid: { color: colors.border },
        ticks: { color: colors.textSecondary, font: { family: "'DM Mono', monospace" } }
      },
      x: {
        grid: { display: false },
        ticks: { color: colors.textSecondary, font: { family: "'DM Sans', sans-serif" }, maxTicksLimit: 10 }
      }
    }
  };

  return <Line options={options} data={data} />;
}
