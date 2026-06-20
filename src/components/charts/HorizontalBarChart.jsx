import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useThemeColors } from '../../hooks/useThemeColors';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export function HorizontalBarChart({ data }) {
  const colors = useThemeColors();

  const options = {
    indexAxis: 'y',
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
        grid: { display: false },
        ticks: { color: colors.textSecondary, font: { family: "'DM Sans', sans-serif" } }
      },
      x: {
        beginAtZero: true,
        min: 0,
        grid: { color: colors.border },
        ticks: { color: colors.textSecondary, font: { family: "'DM Mono', monospace" } }
      }
    }
  };

  return <Bar options={options} data={data} />;
}
