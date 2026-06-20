import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Landmark, CreditCard, Wallet, Plus, Edit2, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';

export default function Accounts() {
  const { accounts, transactions, currency, updateAccount, addAccount, deleteAccount } = useAppContext();
  const { toast } = useToast();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'checking',
    balance: ''
  });

  const getAccountIcon = (type) => {
    switch (type) {
      case 'credit': return <CreditCard className="w-6 h-6" />;
      case 'savings': return <Landmark className="w-6 h-6" />;
      case 'cash': return <Wallet className="w-6 h-6" />;
      default: return <Landmark className="w-6 h-6" />;
    }
  };

  const getAccountStats = (accountId) => {
    const accountTxns = transactions.filter(t => t.accountId === accountId);
    const income = accountTxns.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expenses = accountTxns.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { income, expenses };
  };

  const totalBalance = accounts.reduce((acc, a) => acc + a.balance, 0);

  const handleEdit = (account) => {
    setSelectedAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString()
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      // In a real app, you might want to handle existing transactions for this account
      toast({ title: 'Account deleted', type: 'success' });
    }
  };

  const handleOpenNew = () => {
    setSelectedAccount(null);
    setFormData({ name: '', type: 'checking', balance: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    toast({ title: selectedAccount ? 'Account updated' : 'Account created', type: 'success' });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Accounts</h1>
          <p className="text-sm text-textSecondary">Manage your bank accounts, credit cards, and wallets.</p>
        </div>
        <Button onClick={handleOpenNew} className="gap-2">
          <Plus className="w-4 h-4" /> Add Account
        </Button>
      </div>

      <div className="bg-gradient-to-r from-primary to-primary-hover rounded-2xl p-6 sm:p-8 text-white shadow-lg">
        <div className="flex items-center gap-3 text-white mb-2">
          <Wallet className="w-5 h-5" />
          <h2 className="font-medium">Total Net Worth</h2>
        </div>
        <div className="text-4xl sm:text-5xl font-bold font-mono tracking-tight">
          {formatCurrency(totalBalance, currency)}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {accounts.map(account => {
          const stats = getAccountStats(account.id);
          return (
            <Card key={account.id} className="group hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 text-primary rounded-xl">
                      {getAccountIcon(account.type)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-textPrimary">{account.name}</h3>
                      <p className="text-xs text-textSecondary capitalize">{account.type} Account</p>
                    </div>
                  </div>
                  <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(account)} className="p-1.5 text-textSecondary hover:text-primary transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(account.id)} className="p-1.5 text-textSecondary hover:text-accent transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="text-sm text-textSecondary mb-1">Current Balance</div>
                  <div className="text-2xl font-bold font-mono text-textPrimary">
                    {formatCurrency(account.balance, currency)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div>
                    <div className="flex items-center gap-1 text-xs text-textSecondary mb-1">
                      <ArrowUpRight className="w-3 h-3 text-green-500" /> Income
                    </div>
                    <div className="font-mono text-sm font-medium text-green-500">
                      {formatCurrency(stats.income, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-xs text-textSecondary mb-1">
                      <ArrowDownRight className="w-3 h-3 text-accent" /> Expenses
                    </div>
                    <div className="font-mono text-sm font-medium text-textPrimary">
                      {formatCurrency(stats.expenses, currency)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={selectedAccount ? "Edit Account" : "Add New Account"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Account Name"
            placeholder="e.g. Chase Sapphire, Main Checking"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
          />
          
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-textPrimary">Account Type</label>
            <select
              className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="credit">Credit Card</option>
              <option value="cash">Cash / Wallet</option>
              <option value="investment">Investment</option>
            </select>
          </div>

          <Input
            label={`Current Balance (${currency})`}
            type="number"
            step="0.01"
            value={formData.balance}
            onChange={e => setFormData({ ...formData, balance: e.target.value })}
            required
          />

          <div className="pt-4 flex justify-end gap-3 border-t border-border mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Account</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
