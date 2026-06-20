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

export function BarChart({ data, hideLegend = false }) {
  const colors = useThemeColors();

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: !hideLegend,
        position: 'top',
        labels: {
          color: colors.textPrimary,
          font: {
            family: "'DM Sans', sans-serif"
          }
        }
      },
      tooltip: {
        backgroundColor: colors.surface,
        titleColor: colors.textPrimary,
        bodyColor: colors.textSecondary,
        borderColor: colors.border,
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        min: 0,
        grid: {
          color: colors.border,
        },
        ticks: {
          color: colors.textSecondary,
          font: {
            family: "'DM Mono', monospace"
          }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: colors.textSecondary,
          font: {
            family: "'DM Sans', sans-serif"
          }
        }
      }
    }
  };

  return <Bar options={options} data={data} />;
}
