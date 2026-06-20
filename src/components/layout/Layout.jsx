import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { cn } from '../../utils/cn';

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const location = useLocation();

  return (
    <div>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/80 backdrop-blur-sm lg:hidden transition-opacity animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
      )}>
        <Sidebar className="w-full h-full lg:shadow-none" />
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col min-h-screen bg-background transition-colors duration-300">
        <Topbar 
          onMenuClick={() => setSidebarOpen(true)} 
          onAddExpense={() => setIsAddExpenseOpen(true)}
        />

        <main className="flex-1 overflow-y-auto">
          <div key={location.pathname} className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 animate-slide-up">
            <Outlet context={{ isAddExpenseOpen, setIsAddExpenseOpen }} />
          </div>
        </main>
      </div>
    </div>
  );
}
