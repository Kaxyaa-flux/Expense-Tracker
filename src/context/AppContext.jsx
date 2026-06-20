import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockCategories, mockAccounts, mockBudgets, mockTransactions } from '../data/mockData';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [categories, setCategories] = useState(mockCategories);
  const [accounts, setAccounts] = useState(mockAccounts);
  const [budgets, setBudgets] = useState(mockBudgets);
  const [transactions, setTransactions] = useState(mockTransactions);
  
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('spendly-theme') || 'system';
  });
  const [darkMode, setDarkMode] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to Spendly', message: 'Your account has been created successfully.', read: false, time: new Date().toISOString() },
    { id: 2, title: 'Budget Alert', message: 'You have reached 80% of your Food & Dining budget.', read: false, time: new Date(Date.now() - 86400000).toISOString() },
  ]);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'system' && mediaQuery.matches);
      setDarkMode(isDark);
      
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();

    if (theme === 'system') {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  const setTheme = (newTheme) => {
    localStorage.setItem('spendly-theme', newTheme);
    setThemeState(newTheme);
  };

  // Deprecated but kept for backward compatibility if any component calls it
  const toggleDarkMode = () => setTheme(darkMode ? 'light' : 'dark');

  const addTransaction = (txn) => {
    setTransactions(prev => [{ ...txn, id: `txn_${Date.now()}` }, ...prev]);
  };
  
  const updateTransaction = (id, updatedTxn) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedTxn } : t));
  };
  
  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addBudget = (budget) => {
    setBudgets(prev => [...prev, { ...budget, id: `bud_${Date.now()}` }]);
  };

  const updateBudget = (id, updatedBudget) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updatedBudget } : b));
  };

  const deleteBudget = (id) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addCategory = (category) => {
    setCategories(prev => [...prev, { ...category, id: `cat_${Date.now()}` }]);
  };

  const updateCategory = (id, updatedCategory) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updatedCategory } : c));
  };

  const deleteCategory = (id) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  return (
    <AppContext.Provider value={{
      categories, accounts, budgets, transactions, notifications,
      addTransaction, updateTransaction, deleteTransaction,
      addBudget, updateBudget, deleteBudget,
      addCategory, updateCategory, deleteCategory,
      markNotificationRead, markAllNotificationsRead,
      darkMode, toggleDarkMode, setDarkMode, theme, setTheme,
      currency, setCurrency
    }}>
      {children}
    </AppContext.Provider>
  );
};
