import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { formatCurrency } from '../utils/formatCurrency';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { BarChart } from '../components/charts/BarChart';
import { DonutChart } from '../components/charts/DonutChart';
import { ArrowUpRight, ArrowDownRight, Wallet, Target, CreditCard } from 'lucide-react';
import { format, subMonths, isSameMonth } from 'date-fns';

export default function Dashboard() {
  const { transactions, categories, budgets, currency } = useAppContext();

  const {
    totalSpent,
    totalIncome,
    savings,
    budgetUsedPercent,
    barChartData,
    donutChartData,
    budgetProgress,
    recentTransactions
  } = useMemo(() => {
    const now = new Date();
    
    // Filter this month's transactions
    const thisMonthTxns = transactions.filter(t => isSameMonth(new Date(t.date), now));
    
    // Metrics
    const totalSpent = thisMonthTxns.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const totalIncome = thisMonthTxns.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const savings = totalIncome - totalSpent;
    
    // Budgets
    const totalBudget = budgets.reduce((acc, b) => acc + b.amount, 0);
    const budgetUsedPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    // Bar Chart Data (Last 6 months)
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(now, 5 - i);
      return { month: d, label: format(d, 'MMM') };
    });

    const barData = {
      labels: last6Months.map(m => m.label),
      datasets: [
        {
          label: 'Income',
          data: last6Months.map(m => {
            return transactions
              .filter(t => t.type === 'income' && isSameMonth(new Date(t.date), m.month))
              .reduce((acc, t) => acc + t.amount, 0);
          }),
          backgroundColor: '#312A44', // Midnight Orchid
          borderRadius: 4,
        },
        {
          label: 'Expenses',
          data: last6Months.map(m => {
            return transactions
              .filter(t => t.type === 'expense' && isSameMonth(new Date(t.date), m.month))
              .reduce((acc, t) => acc + t.amount, 0);
          }),
          backgroundColor: '#88708E', // Dusky Lilac
          borderRadius: 4,
        }
      ]
    };

    // Donut Chart Data (Expenses by Category for this month)
    const expensesByCategory = {};
    thisMonthTxns.filter(t => t.type === 'expense').forEach(t => {
      expensesByCategory[t.categoryId] = (expensesByCategory[t.categoryId] || 0) + t.amount;
    });

    const donutData = {
      labels: Object.keys(expensesByCategory).map(id => categories.find(c => c.id === id)?.name || 'Unknown'),
      datasets: [{
        data: Object.values(expensesByCategory),
        backgroundColor: Object.keys(expensesByCategory).map(id => categories.find(c => c.id === id)?.color || '#ccc'),
        borderWidth: 0,
      }]
    };

    // Budget Progress (Top 3)
    const budgetProgress = budgets.slice(0, 3).map(budget => {
      const cat = categories.find(c => c.id === budget.categoryId);
      const spent = thisMonthTxns
        .filter(t => t.type === 'expense' && t.categoryId === budget.categoryId)
        .reduce((acc, t) => acc + t.amount, 0);
      const percent = Math.min((spent / budget.amount) * 100, 100);
      return { ...budget, cat, spent, percent };
    });

    // Recent Transactions
    const recentTransactions = transactions.slice(0, 5).map(t => ({
      ...t,
      category: categories.find(c => c.id === t.categoryId)
    }));

    return { totalSpent, totalIncome, savings, budgetUsedPercent, barChartData: barData, donutChartData: donutData, budgetProgress, recentTransactions };
  }, [transactions, categories, budgets]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Dashboard Overview</h1>
        <div className="text-sm text-textSecondary">
          Showing data for {format(new Date(), 'MMMM yyyy')}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-textPrimary">{formatCurrency(totalSpent, currency)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-textPrimary">{formatCurrency(totalIncome, currency)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Savings</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold font-mono ${savings >= 0 ? 'text-primary' : 'text-accent'}`}>
              {savings > 0 ? '+' : ''}{formatCurrency(savings, currency)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Used</CardTitle>
            <Target className="h-4 w-4 text-textSecondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-textPrimary">{budgetUsedPercent.toFixed(1)}%</div>
            <div className="mt-2 h-2 w-full bg-border rounded-full overflow-hidden">
              <div 
                className={`h-full ${budgetUsedPercent > 90 ? 'bg-red-500' : budgetUsedPercent > 75 ? 'bg-yellow-500' : 'bg-primary'}`}
                style={{ width: `${Math.min(budgetUsedPercent, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Income vs Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <BarChart data={barChartData} />
            </div>
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <div className="h-[300px] w-full max-w-[300px]">
              <DonutChart data={donutChartData} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Transactions</CardTitle>
            <Link to="/transactions" className="text-sm text-primary hover:text-primary-hover font-medium">View All</Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map(txn => (
                <div key={txn.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: txn.category?.color || '#ccc' }}
                    >
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-medium text-textPrimary">{txn.description}</p>
                      <div className="flex items-center gap-2 text-xs text-textSecondary">
                        <span>{format(new Date(txn.date), 'MMM dd, yyyy')}</span>
                        <span>•</span>
                        <Badge variant="outline" className="text-[10px] py-0">{txn.category?.name}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className={`font-mono font-medium ${txn.type === 'income' ? 'text-green-500' : 'text-textPrimary'}`}>
                    {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount, currency)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Budget Progress</CardTitle>
            <Link to="/budgets" className="text-sm text-primary hover:text-primary-hover font-medium">Manage</Link>
          </CardHeader>
          <CardContent className="space-y-6">
            {budgetProgress.map(budget => (
              <div key={budget.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: budget.cat?.color }} />
                    <span className="text-sm font-medium text-textPrimary">{budget.cat?.name}</span>
                  </div>
                  <span className="text-sm text-textSecondary font-mono">
                    {formatCurrency(budget.spent, currency)} / {formatCurrency(budget.amount, currency)}
                  </span>
                </div>
                <div className="h-2 w-full bg-border rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${budget.percent > 90 ? 'bg-red-500' : budget.percent > 75 ? 'bg-yellow-500' : 'bg-primary'}`}
                    style={{ width: `${budget.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
