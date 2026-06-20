import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useAppContext } from '../../context/AppContext';

export function TransactionModal({ isOpen, onClose, transaction = null }) {
  const { categories, accounts, addTransaction, updateTransaction, currency } = useAppContext();
  
  const [formData, setFormData] = useState({
    amount: '',
    type: 'expense',
    categoryId: categories[0]?.id || '',
    accountId: accounts[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    description: '',
    tags: '',
    isRecurring: false
  });

  useEffect(() => {
    if (transaction) {
      setFormData({
        ...transaction,
        amount: transaction.amount.toString(),
        date: new Date(transaction.date).toISOString().split('T')[0],
        tags: transaction.tags ? transaction.tags.join(', ') : ''
      });
    } else {
      setFormData({
        amount: '',
        type: 'expense',
        categoryId: categories[0]?.id || '',
        accountId: accounts[0]?.id || '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        tags: '',
        isRecurring: false
      });
    }
  }, [transaction, isOpen, categories, accounts]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = {
      ...formData,
      amount: parseFloat(formData.amount),
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
      date: new Date(formData.date).toISOString()
    };

    if (transaction) {
      updateTransaction(transaction.id, submitData);
    } else {
      addTransaction(submitData);
    }
    
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={transaction ? 'Edit Transaction' : 'Add Transaction'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-textPrimary mb-1.5">Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['expense', 'income', 'transfer'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, type }))}
                  className={`px-3 py-2 text-sm rounded-lg border capitalize transition-all ${
                    formData.type === type 
                      ? type === 'income' ? 'border-green-500 bg-green-500/10 text-green-500' 
                        : type === 'expense' ? 'border-accent bg-accent/10 text-accent'
                        : 'border-blue-500 bg-blue-500/10 text-blue-500'
                      : 'border-border text-textSecondary hover:bg-secondary/10'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Input
            label={`Amount (${currency})`}
            type="number"
            step="0.01"
            required
            value={formData.amount}
            onChange={e => setFormData({ ...formData, amount: e.target.value })}
          />

          <Input
            label="Date"
            type="date"
            required
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
          />

          <div className="col-span-2">
            <Input
              label="Description"
              required
              placeholder="What was this for?"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-textPrimary">Category</label>
            <select
              className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
              value={formData.categoryId}
              onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
              required
            >
              {categories.filter(c => formData.type === 'transfer' ? true : c.type === formData.type).map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-textPrimary">Account</label>
            <select
              className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
              value={formData.accountId}
              onChange={e => setFormData({ ...formData, accountId: e.target.value })}
              required
            >
              {accounts.map(acc => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <Input
              label="Tags (comma separated)"
              placeholder="e.g. vacation, gift, tax"
              value={formData.tags}
              onChange={e => setFormData({ ...formData, tags: e.target.value })}
            />
          </div>

          <div className="col-span-2 flex items-center mt-2">
            <input
              id="isRecurring"
              type="checkbox"
              checked={formData.isRecurring}
              onChange={e => setFormData({ ...formData, isRecurring: e.target.checked })}
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary accent-primary"
            />
            <label htmlFor="isRecurring" className="ml-2 block text-sm text-textPrimary">
              This is a recurring transaction
            </label>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save Transaction</Button>
        </div>
      </form>
    </Modal>
  );
}
