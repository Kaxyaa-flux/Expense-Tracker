import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatCurrency';
import { format } from 'date-fns';
import { TransactionModal } from '../components/transactions/TransactionModal';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { EmptyState } from '../components/ui/EmptyState';
import { Search, Filter, Download, Trash2, Edit2, CreditCard } from 'lucide-react';

export default function Transactions() {
  const { transactions, categories, deleteTransaction, currency } = useAppContext();
  const { isAddExpenseOpen, setIsAddExpenseOpen } = useOutletContext();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedTxn, setSelectedTxn] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = t.description.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === 'all' || t.type === filterType;
      return matchesSearch && matchesType;
    });
  }, [transactions, search, filterType]);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      deleteTransaction(id);
      toast({ title: 'Transaction deleted', type: 'success' });
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedIds.size} transactions?`)) {
      selectedIds.forEach(id => deleteTransaction(id));
      setSelectedIds(new Set());
      toast({ title: 'Transactions deleted', type: 'success' });
    }
  };

  const toggleSelect = (id) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleExport = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Currency'];
    const rows = filteredTransactions.map(t => [
      new Date(t.date).toLocaleDateString(),
      `"${t.description}"`,
      `"${categories.find(c => c.id === t.categoryId)?.name || ''}"`,
      t.type,
      t.amount,
      currency
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(',') + '\n' 
      + rows.map(e => e.join(",")).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Transactions</h1>
          <p className="text-sm text-textSecondary">Manage your income and expenses.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={() => setIsAddExpenseOpen(true)}>Add Transaction</Button>
        </div>
      </div>

      <Card className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
            <Input 
              placeholder="Search transactions..." 
              className="pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex bg-border p-1 rounded-lg">
              {['all', 'expense', 'income'].map(type => (
                <button
                  key={type}
                  onClick={() => setFilterType(type)}
                  className={`px-4 py-1.5 text-sm rounded-md capitalize transition-colors ${filterType === type ? 'bg-surface shadow-sm font-medium text-textPrimary' : 'text-textSecondary hover:text-textPrimary'}`}
                >
                  {type}
                </button>
              ))}
            </div>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="bg-primary/10 text-primary p-3 rounded-lg flex items-center justify-between mb-4 border border-primary/20">
            <span className="font-medium text-sm">{selectedIds.size} selected</span>
            <Button variant="danger" size="sm" onClick={handleBulkDelete}>Delete Selected</Button>
          </div>
        )}

        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-textSecondary uppercase bg-secondary/10 border-y border-border">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input 
                    type="checkbox" 
                    className="rounded border-border text-primary focus:ring-primary"
                    checked={selectedIds.size === filteredTransactions.length && filteredTransactions.length > 0}
                    onChange={e => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(filteredTransactions.map(t => t.id)));
                      } else {
                        setSelectedIds(new Set());
                      }
                    }}
                  />
                </th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8">
                    <EmptyState 
                      icon={CreditCard}
                      title="No transactions found"
                      description={search || filterType !== 'all' ? "Try adjusting your search or filters to find what you're looking for." : "You haven't added any transactions yet. Get started by adding your first income or expense!"}
                      action={
                        <Button onClick={() => setIsAddExpenseOpen(true)} size="sm">
                          Add Transaction
                        </Button>
                      }
                      className="border-none bg-transparent dark:bg-transparent"
                    />
                  </td>
                </tr>
              ) : filteredTransactions.map(txn => {
                const category = categories.find(c => c.id === txn.categoryId);
                const isSelected = selectedIds.has(txn.id);
                
                return (
                  <tr key={txn.id} className={`hover:bg-secondary/10 transition-colors ${isSelected ? 'bg-primary/5' : ''}`}>
                    <td className="px-4 py-3">
                      <input 
                        type="checkbox" 
                        className="rounded border-border text-primary focus:ring-primary"
                        checked={isSelected}
                        onChange={() => toggleSelect(txn.id)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: category?.color || '#ccc' }}
                        >
                          <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-textPrimary">{txn.description}</div>
                          {txn.tags && txn.tags.length > 0 && (
                            <div className="flex gap-1 mt-0.5">
                              {txn.tags.map(tag => (
                                <span key={tag} className="text-[10px] text-textSecondary bg-border px-1.5 py-0.5 rounded">#{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{category?.name}</Badge>
                    </td>
                    <td className="px-4 py-3 text-textSecondary">
                      {format(new Date(txn.date), 'MMM dd, yyyy')}
                    </td>
                    <td className={`px-4 py-3 text-right font-mono font-medium ${txn.type === 'income' ? 'text-green-500' : 'text-textPrimary'}`}>
                      {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount, currency)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => { setSelectedTxn(txn); setIsAddExpenseOpen(true); }}
                          className="p-1.5 text-textSecondary hover:text-primary hover:bg-primary/10 rounded transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(txn.id)}
                          className="p-1.5 text-textSecondary hover:text-accent hover:bg-accent/10 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <TransactionModal 
        isOpen={isAddExpenseOpen} 
        onClose={() => { setIsAddExpenseOpen(false); setSelectedTxn(null); }}
        transaction={selectedTxn}
      />
    </div>
  );
}
