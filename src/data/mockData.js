export const mockUser = {
  id: 'user_1',
  name: 'John Doe',
  email: 'john@example.com',
  avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=1D9E75&color=fff',
  preferences: {
    currency: 'INR',
    darkMode: false,
    emailAlerts: true,
    budgetAlertThreshold: 80,
  }
};

export const mockCategories = [
  { id: 'cat_1', name: 'Housing', color: '#1D9E75', icon: 'Home', type: 'expense' },
  { id: 'cat_2', name: 'Food & Dining', color: '#D85A30', icon: 'Utensils', type: 'expense' },
  { id: 'cat_3', name: 'Transportation', color: '#3b82f6', icon: 'Car', type: 'expense' },
  { id: 'cat_4', name: 'Utilities', color: '#eab308', icon: 'Zap', type: 'expense' },
  { id: 'cat_5', name: 'Entertainment', color: '#a855f7', icon: 'Film', type: 'expense' },
  { id: 'cat_6', name: 'Shopping', color: '#ec4899', icon: 'ShoppingBag', type: 'expense' },
  { id: 'cat_7', name: 'Salary', color: '#10b981', icon: 'Briefcase', type: 'income' },
  { id: 'cat_8', name: 'Investments', color: '#6366f1', icon: 'TrendingUp', type: 'income' }
];

export const mockAccounts = [
  { id: 'acc_1', name: 'Main Bank Account', type: 'Bank', balance: 150000 },
  { id: 'acc_2', name: 'Credit Card', type: 'Card', balance: -15000 },
  { id: 'acc_3', name: 'Cash Wallet', type: 'Cash', balance: 5000 }
];

export const mockBudgets = [
  { id: 'bud_1', categoryId: 'cat_2', amount: 20000, period: 'monthly' },
  { id: 'bud_2', categoryId: 'cat_3', amount: 8000, period: 'monthly' },
  { id: 'bud_3', categoryId: 'cat_6', amount: 10000, period: 'monthly' }
];

// Generate 30 mock transactions over the last 30 days
const generateTransactions = () => {
  const transactions = [];
  const now = new Date();
  
  const sampleDescriptions = [
    { catId: 'cat_2', desc: 'Grocery Store', range: [1000, 5000] },
    { catId: 'cat_2', desc: 'Coffee Shop', range: [200, 800] },
    { catId: 'cat_2', desc: 'Restaurant', range: [1500, 4000] },
    { catId: 'cat_3', desc: 'Uber Ride', range: [300, 1200] },
    { catId: 'cat_3', desc: 'Gas Station', range: [2000, 4000] },
    { catId: 'cat_6', desc: 'Amazon Purchase', range: [1000, 8000] },
    { catId: 'cat_4', desc: 'Electricity Bill', range: [1500, 3000] },
    { catId: 'cat_5', desc: 'Netflix Subscription', range: [649, 649] },
  ];

  // Income
  transactions.push({
    id: 'txn_income_1',
    amount: 120000,
    type: 'income',
    categoryId: 'cat_7',
    date: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
    description: 'Monthly Salary',
    accountId: 'acc_1',
    tags: ['salary'],
    isRecurring: true,
  });

  for (let i = 0; i < 30; i++) {
    const randomDaysAgo = Math.floor(Math.random() * 30);
    const date = new Date(now);
    date.setDate(date.getDate() - randomDaysAgo);
    
    const sample = sampleDescriptions[Math.floor(Math.random() * sampleDescriptions.length)];
    const amount = Math.floor(Math.random() * (sample.range[1] - sample.range[0])) + sample.range[0];

    transactions.push({
      id: `txn_${i}`,
      amount: amount,
      type: 'expense',
      categoryId: sample.catId,
      date: date.toISOString(),
      description: sample.desc,
      accountId: 'acc_1',
      tags: [],
      isRecurring: false,
    });
  }
  
  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};

export const mockTransactions = generateTransactions();
