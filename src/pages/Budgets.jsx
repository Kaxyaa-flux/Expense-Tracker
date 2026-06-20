import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { BudgetModal } from '../components/budgets/BudgetModal';
import { format, isSameMonth, endOfMonth, differenceInDays } from 'date-fns';
import { Plus, Edit2, Trash2, Target, AlertCircle } from 'lucide-react';

export default function Budgets() {
  const { transactions, categories, budgets, deleteBudget, currency } = useAppContext();
  const { toast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  const { budgetStats, budgetDetails, daysRemaining } = useMemo(() => {
    const now = new Date();
    const end = endOfMonth(now);
    const daysRemaining = differenceInDays(end, now);

    const thisMonthTxns = transactions.filter(t => isSameMonth(new Date(t.date), now) && t.type === 'expense');

    let totalBudget = 0;
    let totalSpent = 0;

    const budgetDetails = budgets.map(budget => {
      const cat = categories.find(c => c.id === budget.categoryId);
      const spent = thisMonthTxns
        .filter(t => t.categoryId === budget.categoryId)
        .reduce((acc, t) => acc + t.amount, 0);
      
      const percent = Math.min((spent / budget.amount) * 100, 100);
      const remaining = budget.amount - spent;
      
      totalBudget += budget.amount;
      totalSpent += spent;

      return { ...budget, cat, spent, percent, remaining };
    }).sort((a, b) => b.percent - a.percent);

    const overallPercent = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

    return { 
      budgetStats: { totalBudget, totalSpent, overallPercent },
      budgetDetails,
      daysRemaining
    };
  }, [transactions, categories, budgets]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this budget?')) {
      deleteBudget(id);
      toast({ title: 'Budget deleted', type: 'success' });
    }
  };

  const handleEdit = (budget) => {
    setSelectedBudget(budget);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Budgets</h1>
          <p className="text-sm text-textSecondary">Manage your monthly spending limits.</p>
        </div>
        <Button onClick={() => { setSelectedBudget(null); setIsModalOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> New Budget
        </Button>
      </div>

      <Card className="bg-primary text-white border-0 overflow-hidden relative">
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary/50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/3" />
        <CardContent className="p-6 sm:p-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-2 text-white mb-2">
                <Target className="w-5 h-5" />
                <h3 className="font-medium">Monthly Summary</h3>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold font-mono">{formatCurrency(budgetStats.totalSpent, currency)}</span>
                <span className="text-white/70 mb-1">/ {formatCurrency(budgetStats.totalBudget, currency)}</span>
              </div>
              <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden max-w-md">
                <div 
                  className={`h-full transition-all duration-1000 ${budgetStats.overallPercent > 90 ? 'bg-red-400' : budgetStats.overallPercent > 75 ? 'bg-yellow-400' : 'bg-white'}`}
                  style={{ width: `${Math.min(budgetStats.overallPercent, 100)}%` }}
                />
              </div>
              <p className="text-sm text-white/70">
                You have spent {budgetStats.overallPercent.toFixed(1)}% of your total budget with {daysRemaining} days remaining in {format(new Date(), 'MMMM')}.
              </p>
            </div>
            {budgetStats.overallPercent > 90 && (
              <div className="bg-red-500/20 text-red-100 p-4 rounded-xl border border-red-500/30 flex items-start gap-3 max-w-xs shrink-0">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">You are dangerously close to exceeding your overall monthly budget!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {budgetDetails.map(budget => (
          <Card key={budget.id} className="flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: budget.cat?.color || '#ccc' }}
                >
                  {/* Icon placeholder since we aren't storing lucide components directly in JSON easily */}
                  <div className="w-4 h-4 bg-white/20 rounded-sm" />
                </div>
                <div>
                  <CardTitle className="text-base">{budget.cat?.name}</CardTitle>
                  <p className="text-xs text-textSecondary capitalize">{budget.period}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => handleEdit(budget)} className="p-1.5 text-textSecondary hover:text-primary transition-colors">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(budget.id)} className="p-1.5 text-textSecondary hover:text-accent transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-end pt-4 space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-textPrimary">Spent: {formatCurrency(budget.spent, currency)}</span>
                  <span className="text-textSecondary">Limit: {formatCurrency(budget.amount, currency)}</span>
                </div>
                <div className="h-2 w-full bg-border rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${budget.percent > 90 ? 'bg-red-500' : budget.percent > 75 ? 'bg-yellow-500' : 'bg-primary'}`}
                    style={{ width: `${budget.percent}%` }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs">
                <span className={`${budget.remaining < 0 ? 'text-accent' : 'text-textSecondary'}`}>
                  {budget.remaining < 0 ? 'Over budget by' : 'Remaining'}: <span className="font-medium font-mono">{formatCurrency(Math.abs(budget.remaining), currency)}</span>
                </span>
                <span className="text-textSecondary">{budget.percent.toFixed(0)}% used</span>
              </div>
            </CardContent>
          </Card>
        ))}

        <button 
          onClick={() => { setSelectedBudget(null); setIsModalOpen(true); }}
          className="rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center p-6 text-textSecondary hover:text-primary hover:border-primary/30 transition-colors min-h-[200px]"
        >
          <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mb-3">
            <Plus className="w-6 h-6" />
          </div>
          <span className="font-medium">Create New Budget</span>
        </button>
      </div>

      <BudgetModal 
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedBudget(null); }}
        budget={selectedBudget}
      />
    </div>
  );
}
