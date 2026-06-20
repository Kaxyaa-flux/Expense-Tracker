import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppContext } from '../../context/AppContext';

export function BudgetModal({ isOpen, onClose, budget = null }) {
  const { categories, addBudget, updateBudget, currency } = useAppContext();
  
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const [formData, setFormData] = useState({
    categoryId: expenseCategories[0]?.id || '',
    amount: '',
    period: 'monthly'
  });

  useEffect(() => {
    if (budget) {
      setFormData({
        categoryId: budget.categoryId,
        amount: budget.amount.toString(),
        period: budget.period || 'monthly'
      });
    } else {
      setFormData({
        categoryId: expenseCategories[0]?.id || '',
        amount: '',
        period: 'monthly'
      });
    }
  }, [budget, isOpen, categories]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      amount: parseFloat(formData.amount),
    };

    if (budget) {
      updateBudget(budget.id, submitData);
    } else {
      addBudget(submitData);
    }
    
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={budget ? 'Edit Budget' : 'Create New Budget'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-textPrimary">Category</label>
          <select
            className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
            value={formData.categoryId}
            onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
            required
            disabled={!!budget} // Don't allow changing category of existing budget
          >
            {expenseCategories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <Input
          label={`Monthly Limit (${currency})`}
          type="number"
          step="0.01"
          required
          value={formData.amount}
          onChange={e => setFormData({ ...formData, amount: e.target.value })}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-textPrimary">Period</label>
          <select
            className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
            value={formData.period}
            onChange={e => setFormData({ ...formData, period: e.target.value })}
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Budget</Button>
        </div>
      </form>
    </Modal>
  );
}
