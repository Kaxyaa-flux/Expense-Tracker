import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { User, Bell, Shield, Moon, Download, Trash2, Upload } from 'lucide-react';
import { format } from 'date-fns';

export default function Settings() {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode, theme, setTheme, currency, setCurrency, transactions, categories, budgets, accounts } = useAppContext();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [preferences, setPreferences] = useState({ emailAlerts: true, budgetThreshold: 80 });

  const handleProfileSave = (e) => {
    e.preventDefault();
    toast({ title: 'Profile updated', description: 'Your changes have been saved.', type: 'success' });
  };

  const handlePasswordSave = (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast({ title: 'Error', description: 'Passwords do not match.', type: 'error' });
      return;
    }
    toast({ title: 'Password updated', description: 'Your password has been changed securely.', type: 'success' });
    setPasswords({ current: '', new: '', confirm: '' });
  };

  const handleExportData = (type) => {
    const data = { user, preferences, currency, accounts, categories, budgets, transactions };
    
    if (type === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `spendly_export_${format(new Date(), 'yyyy-MM-dd')}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Data exported', description: 'Your complete data archive has been downloaded.' });
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you absolutely sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.')) {
      toast({ title: 'Account deleted', description: 'We are sorry to see you go.', type: 'info' });
      logout();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-textPrimary">Settings</h1>
        <p className="text-sm text-textSecondary">Manage your account settings and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-col space-y-1">
            {[
              { id: 'profile', label: 'Profile', icon: User },
              { id: 'preferences', label: 'Preferences', icon: Moon },
              { id: 'notifications', label: 'Notifications', icon: Bell },
              { id: 'security', label: 'Security', icon: Shield },
              { id: 'data', label: 'Data & Privacy', icon: Download },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id ? 'bg-primary/10 text-primary' : 'text-textSecondary hover:bg-secondary/10 hover:text-textPrimary'}`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="flex-1 space-y-6">
          {activeTab === 'profile' && (
            <Card>
              <CardHeader>
                <CardTitle>Profile Details</CardTitle>
                <CardDescription>Update your personal information and avatar.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSave} className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-border">
                    <img 
                      src={user?.avatar} 
                      alt="Avatar" 
                      className="w-24 h-24 rounded-full border-4 border-surface shadow-sm"
                    />
                    <div className="space-y-2 text-center sm:text-left">
                      <Button variant="outline" type="button" className="gap-2">
                        <Upload className="w-4 h-4" /> Change Avatar
                      </Button>
                      <p className="text-xs text-textSecondary">JPG, GIF or PNG. Max size of 2MB.</p>
                    </div>
                  </div>
                  
                  <div className="grid gap-4 max-w-md">
                    <Input
                      label="Full Name"
                      value={profileData.name}
                      onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      value={profileData.email}
                      onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                    />
                  </div>
                  
                  <div className="pt-4 flex justify-end">
                    <Button type="submit">Save Changes</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === 'preferences' && (
            <Card>
              <CardHeader>
                <CardTitle>App Preferences</CardTitle>
                <CardDescription>Customize how Spendly looks and feels.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-b border-border">
                  <div className="space-y-1">
                    <h3 className="font-medium text-textPrimary">Theme Preference</h3>
                    <p className="text-sm text-textSecondary">Choose your preferred appearance.</p>
                  </div>
                  <div className="flex bg-border p-1 rounded-lg">
                    {['light', 'dark', 'system'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all ${theme === t ? 'bg-surface text-primary shadow-sm' : 'text-textSecondary hover:text-textPrimary'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="max-w-md space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-textPrimary">Base Currency</label>
                    <select
                      className="flex h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-textPrimary"
                      value={currency}
                      onChange={e => {
                        setCurrency(e.target.value);
                        toast({ title: 'Currency updated', description: `Your base currency is now ${e.target.value}.` });
                      }}
                    >
                      <option value="INR">₹ INR - Indian Rupee</option>
                      <option value="USD">$ USD - US Dollar</option>
                      <option value="EUR">€ EUR - Euro</option>
                      <option value="GBP">£ GBP - British Pound</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage when and how you receive alerts.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between py-4 border-b border-border">
                  <div className="space-y-1">
                    <h3 className="font-medium text-textPrimary">Email Alerts</h3>
                    <p className="text-sm text-textSecondary">Receive weekly summary and important updates.</p>
                  </div>
                  <button
                    onClick={() => {
                      setPreferences(p => ({ ...p, emailAlerts: !p.emailAlerts }));
                      toast({ title: 'Preferences saved' });
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${preferences.emailAlerts ? 'bg-primary' : 'bg-border'}`}
                  >
                    <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${preferences.emailAlerts ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="max-w-md space-y-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-textPrimary">Budget Alert Threshold (%)</label>
                    <p className="text-xs text-textSecondary mb-2">Alert me when a budget reaches this percentage.</p>
                    <input
                      type="range"
                      min="50"
                      max="100"
                      step="5"
                      value={preferences.budgetThreshold}
                      onChange={e => setPreferences(p => ({ ...p, budgetThreshold: parseInt(e.target.value) }))}
                      className="w-full accent-primary"
                    />
                    <div className="text-right font-mono text-sm font-medium">{preferences.budgetThreshold}%</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>Update your password and secure your account.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordSave} className="space-y-4 max-w-md">
                  <Input
                    label="Current Password"
                    type="password"
                    required
                    value={passwords.current}
                    onChange={e => setPasswords({ ...passwords, current: e.target.value })}
                  />
                  <Input
                    label="New Password"
                    type="password"
                    required
                    value={passwords.new}
                    onChange={e => setPasswords({ ...passwords, new: e.target.value })}
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    required
                    value={passwords.confirm}
                    onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                  />
                  <div className="pt-4">
                    <Button type="submit">Update Password</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {activeTab === 'data' && (
            <Card>
              <CardHeader>
                <CardTitle>Data & Privacy</CardTitle>
                <CardDescription>Export your data or delete your account.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div>
                  <h3 className="text-base font-medium text-textPrimary mb-2">Export Data</h3>
                  <p className="text-sm text-textSecondary mb-4">Download a complete archive of all your Spendly data including transactions, budgets, and settings.</p>
                  <Button onClick={() => handleExportData('json')} variant="outline" className="gap-2">
                    <Download className="w-4 h-4" /> Export as JSON
                  </Button>
                </div>

                <div className="pt-6 border-t border-red-500/20">
                  <h3 className="text-base font-medium text-red-500 mb-2 flex items-center gap-2">
                    <Trash2 className="w-5 h-5" /> Danger Zone
                  </h3>
                  <p className="text-sm text-textSecondary mb-4">Once you delete your account, there is no going back. Please be certain.</p>
                  <Button onClick={handleDeleteAccount} variant="danger">
                    Delete Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
