import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../utils/formatCurrency';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { LineChart } from '../components/charts/LineChart';
import { BarChart } from '../components/charts/BarChart';
import { format, subDays, isSameMonth, subMonths } from 'date-fns';
import { Lightbulb, TrendingDown, TrendingUp } from 'lucide-react';

export default function Analytics() {
  const { transactions, categories, currency } = useAppContext();
  const [timeRange, setTimeRange] = useState('month'); // 'month', 'year'

  const { lineData, topCategoriesData, monthlyExpensesData, heatmapData, insights, savingsRate } = useMemo(() => {
    const now = new Date();
    let filteredTxns = [];
    
    if (timeRange === 'month') {
      filteredTxns = transactions.filter(t => isSameMonth(new Date(t.date), now));
    } else {
      filteredTxns = transactions.filter(t => new Date(t.date).getFullYear() === now.getFullYear());
    }

    // Line Chart Data (Trend)
    const dates = timeRange === 'month' 
      ? Array.from({length: 30}, (_, i) => format(subDays(now, 29 - i), 'MMM dd'))
      : Array.from({length: 12}, (_, i) => format(subMonths(now, 11 - i), 'MMM'));

    const expensesByDate = {};
    filteredTxns.filter(t => t.type === 'expense').forEach(t => {
      const dateKey = timeRange === 'month' ? format(new Date(t.date), 'MMM dd') : format(new Date(t.date), 'MMM');
      expensesByDate[dateKey] = (expensesByDate[dateKey] || 0) + t.amount;
    });

    const customPalette = ['#312A44', '#88708E', '#BAB0C8', '#D7C5D8', '#DAD4DF'];

    const lineData = {
      labels: dates,
      datasets: [{
        label: 'Spending',
        data: dates.map(d => expensesByDate[d] || 0),
        borderColor: '#88708E',
        backgroundColor: 'rgba(136, 112, 142, 0.1)',
        fill: true,
        tension: 0.4
      }]
    };

    // Top 5 Categories
    const expensesByCategory = {};
    filteredTxns.filter(t => t.type === 'expense').forEach(t => {
      expensesByCategory[t.categoryId] = (expensesByCategory[t.categoryId] || 0) + t.amount;
    });
    
    const topCategories = Object.entries(expensesByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, amount]) => ({
        cat: categories.find(c => c.id === id),
        amount
      }));

    const topCategoriesData = {
      labels: topCategories.map(c => c.cat?.name || 'Unknown'),
      datasets: [{
        label: 'Amount',
        data: topCategories.map(c => c.amount),
        backgroundColor: topCategories.map((c, i) => customPalette[i % customPalette.length]),
        borderRadius: 4
      }]
    };

    // Savings Rate
    const totalIncome = filteredTxns.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = filteredTxns.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    // Insights
    const topCatName = topCategories[0]?.cat?.name || 'Unknown';
    const topCatAmount = topCategories[0]?.amount || 0;
    const insights = [
      `Your highest spending category is ${topCatName} at ${formatCurrency(topCatAmount, currency)}.`,
      savingsRate > 20 ? "Great job! You're saving more than 20% of your income." : "Consider reducing discretionary spending to boost your savings rate.",
      totalExpense > totalIncome ? "Warning: Your expenses exceed your income." : "You are spending within your means."
    ];

    // Heatmap (Last 30 days)
    const heatmapData = Array.from({length: 30}, (_, i) => {
      const d = subDays(now, 29 - i);
      const key = format(d, 'MMM dd');
      return { date: key, amount: expensesByDate[key] || 0 };
    });

    return { lineData, topCategoriesData, heatmapData, insights, savingsRate };
  }, [transactions, timeRange, categories, currency]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Analytics</h1>
          <p className="text-sm text-textSecondary">Deep dive into your spending patterns.</p>
        </div>
        <div className="flex bg-surface p-1 rounded-lg border border-border">
          <button
            onClick={() => setTimeRange('month')}
            className={`px-4 py-1.5 text-sm rounded-md transition-colors ${timeRange === 'month' ? 'bg-primary text-white font-medium' : 'text-textSecondary hover:text-textPrimary'}`}
          >
            This Month
          </button>
          <button
            onClick={() => setTimeRange('year')}
            className={`px-4 py-1.5 text-sm rounded-md transition-colors ${timeRange === 'year' ? 'bg-primary text-white font-medium' : 'text-textSecondary hover:text-textPrimary'}`}
          >
            This Year
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="w-full bg-primary text-white border-0 lg:col-span-2 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-white/80" /> Smart Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
              <div className="text-white/80 text-sm mb-1">Savings Rate</div>
              <div className="text-3xl font-bold font-mono flex items-center gap-2 text-white">
                {savingsRate.toFixed(1)}%
                {savingsRate > 0 ? <TrendingUp className="w-5 h-5 text-green-400" /> : <TrendingDown className="w-5 h-5 text-red-400" />}
              </div>
            </div>
            <ul className="space-y-3">
              {insights.map((insight, i) => (
                <li key={i} className="flex gap-3 text-sm text-white/90 leading-relaxed">
                  <div className="w-1.5 h-1.5 rounded-full bg-white/50 mt-2 shrink-0" />
                  {insight}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="w-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Spending Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <LineChart data={lineData} />
            </div>
          </CardContent>
        </Card>

        <Card className="w-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Top 5 Spending Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <BarChart data={topCategoriesData} hideLegend={true} />
            </div>
          </CardContent>
        </Card>

        <Card className="w-full lg:col-span-2">
          <CardHeader>
            <CardTitle>Daily Spend Intensity</CardTitle>
            <CardDescription>Last 30 Days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {heatmapData.map((day, i) => {
                const maxAmount = Math.max(...heatmapData.map(d => d.amount)) || 1;
                const intensity = day.amount / maxAmount;
                // Using new Lilac (#88708E / 136, 112, 142) for heatmap
                return (
                  <div 
                    key={i}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-md transition-colors"
                    style={{ 
                      backgroundColor: day.amount === 0 
                        ? 'var(--theme-border)'
                        : `rgba(136, 112, 142, ${Math.max(0.2, intensity)})`
                    }}
                    title={`${day.date}: ${formatCurrency(day.amount, currency)}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs text-textSecondary">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-4 h-4 rounded bg-border" />
                <div className="w-4 h-4 rounded bg-accent opacity-20" />
                <div className="w-4 h-4 rounded bg-accent opacity-50" />
                <div className="w-4 h-4 rounded bg-accent opacity-80" />
                <div className="w-4 h-4 rounded bg-accent" />
              </div>
              <span>More</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
