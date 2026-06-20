import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, ReceiptText, PieChart, Target, Tags, WalletCards, Settings, LogOut } from 'lucide-react';
import { cn } from '../../utils/cn';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Transactions', path: '/transactions', icon: ReceiptText },
  { name: 'Analytics', path: '/analytics', icon: PieChart },
  { name: 'Budgets', path: '/budgets', icon: Target },
  { name: 'Categories', path: '/categories', icon: Tags },
  { name: 'Accounts', path: '/accounts', icon: WalletCards },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function Sidebar({ className }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className={cn("flex h-full w-64 flex-col bg-surface border-r border-border transition-colors duration-300", className)}>
      <div className="flex h-16 shrink-0 items-center px-6 border-b border-border">
        <div className="flex items-center gap-2 text-primary">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
            <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
            <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
          </svg>
          <span className="text-xl font-bold tracking-tight text-textPrimary">Spendly</span>
        </div>
      </div>
      
      <div className="flex flex-1 flex-col overflow-y-auto px-4 py-6 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-textSecondary hover:bg-secondary/10 hover:text-secondary"
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0 transition-colors", isActive ? "text-primary" : "text-textSecondary group-hover:text-secondary")} />
              {item.name}
            </NavLink>
          );
        })}
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/10 transition-colors cursor-pointer group">
          <img 
            src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=312A44&color=fff`} 
            alt={user?.name || 'User'} 
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-textPrimary truncate">
              {user?.name || 'User Name'}
            </p>
            <p className="text-xs text-textSecondary truncate">
              {user?.email || 'user@example.com'}
            </p>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); logout(); }}
            className="p-1.5 text-textSecondary hover:text-accent opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-secondary/10"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
