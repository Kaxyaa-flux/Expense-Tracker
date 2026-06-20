import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Wallet, Landmark, Tags, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { id: 1, title: 'Currency & Income', icon: Wallet },
  { id: 2, title: 'Add Accounts', icon: Landmark },
  { id: 3, title: 'Categories', icon: Tags },
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(1);
  const { user } = useAuth();
  const { setCurrency, currency } = useAppContext();
  const navigate = useNavigate();

  // Step 1 State
  const [income, setIncome] = useState('');

  // Step 2 State
  const [accountName, setAccountName] = useState('Main Bank Account');
  const [accountBalance, setAccountBalance] = useState('');
  const [accountType, setAccountType] = useState('Bank');

  // Step 3 State
  const [selectedCategories, setSelectedCategories] = useState(['Housing', 'Food & Dining', 'Transportation', 'Utilities']);

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(prev => prev + 1);
    else handleComplete();
  };

  const handleComplete = () => {
    navigate('/dashboard');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-textPrimary">Set your base currency</h2>
              <p className="text-textSecondary">This will be the default currency for all your transactions and budgets.</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {['INR', 'USD', 'EUR', 'GBP'].map(curr => (
                <button
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${currency === curr ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/30 text-textPrimary'}`}
                >
                  <div className="font-semibold text-lg">{curr}</div>
                </button>
              ))}
            </div>

            <div className="pt-6 border-t border-border space-y-4">
              <h2 className="text-xl font-bold text-textPrimary">Monthly Income</h2>
              <p className="text-sm text-textSecondary">To help you set better budgets, what is your average monthly income?</p>
              <Input
                type="number"
                placeholder={`e.g. 100000`}
                value={income}
                onChange={e => setIncome(e.target.value)}
                label={`Amount in ${currency}`}
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
             <div className="space-y-2">
              <h2 className="text-2xl font-bold text-textPrimary">Add your first account</h2>
              <p className="text-textSecondary">Where do you keep your money? You can add more later.</p>
            </div>

            <div className="space-y-4">
              <Input
                label="Account Name"
                placeholder="e.g. HDFC Bank, Cash Wallet"
                value={accountName}
                onChange={e => setAccountName(e.target.value)}
              />
              
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-textPrimary">Account Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Bank', 'Card', 'Cash', 'Wallet'].map(type => (
                    <button
                      key={type}
                      onClick={() => setAccountType(type)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-all ${accountType === type ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border text-textSecondary hover:bg-secondary/10'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Current Balance"
                type="number"
                placeholder="0.00"
                value={accountBalance}
                onChange={e => setAccountBalance(e.target.value)}
              />
            </div>
          </div>
        );
      case 3:
        const commonCategories = ['Housing', 'Food & Dining', 'Transportation', 'Utilities', 'Entertainment', 'Shopping', 'Healthcare', 'Education'];
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-textPrimary">Select Categories</h2>
              <p className="text-textSecondary">Which categories do you spend on the most?</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {commonCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategories(prev => 
                      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
                    )
                  }}
                  className={`px-4 py-2 rounded-full border flex items-center gap-2 transition-all ${selectedCategories.includes(cat) ? 'bg-primary text-white border-primary' : 'bg-surface text-textSecondary border-border hover:border-primary'}`}
                >
                  {cat}
                  {selectedCategories.includes(cat) && <CheckCircle2 className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2 text-textPrimary">Welcome, {user?.name?.split(' ')[0] || 'there'}!</h1>
          <p className="text-textSecondary">Let's set up your Spendly account in just a few steps.</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-border rounded-full z-0" />
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full z-0 transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%` }}
          />
          
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = step.id < currentStep;
            
            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isActive ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-110' : 
                  isCompleted ? 'bg-primary text-white' : 'bg-surface text-textSecondary border-2 border-border'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className={`text-xs font-medium absolute -bottom-6 w-max ${isActive ? 'text-primary' : 'text-textSecondary'}`}>
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>

        <Card className="p-8 shadow-xl border-0 ring-1 ring-black/5 mt-12 relative overflow-hidden bg-surface">
          {renderStepContent()}

          <div className="mt-12 pt-6 border-t border-border flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => currentStep > 1 ? setCurrentStep(p => p - 1) : navigate('/dashboard')}
            >
              {currentStep > 1 ? 'Back' : 'Skip for now'}
            </Button>
            <div className="flex gap-3">
              <Button onClick={handleNext}>
                {currentStep === 3 ? 'Get Started' : 'Continue'}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
