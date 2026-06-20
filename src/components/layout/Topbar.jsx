import React, { useState, useRef, useEffect } from 'react';
import { Bell, Menu, Plus, Check, Sun, Moon } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAppContext } from '../../context/AppContext';
import { formatDistanceToNow } from 'date-fns';

export function Topbar({ onMenuClick, onAddExpense }) {
  const { notifications, markNotificationRead, markAllNotificationsRead, theme, setTheme } = useAppContext();
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-border bg-surface px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8 transition-colors duration-300">
      <button 
        type="button" 
        className="-m-2.5 p-2.5 text-textSecondary hover:text-textPrimary transition-colors lg:hidden"
        onClick={onMenuClick}
      >
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 items-center">
          <h2 className="text-lg font-medium text-textPrimary hidden sm:block">
            {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
        </div>
        <div className="flex items-center gap-x-4 lg:gap-x-6 relative">
          
          <button
            type="button"
            className="-m-2.5 p-2.5 text-textSecondary hover:text-primary transition-colors"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <div ref={notificationRef} className="relative">
            <button 
              type="button" 
              className="-m-2.5 p-2.5 text-textSecondary hover:text-textPrimary relative transition-colors"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <span className="sr-only">View notifications</span>
              <Bell className="h-6 w-6" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-accent ring-2 ring-surface" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-surface border border-border shadow-lg focus:outline-none overflow-hidden z-50 animate-slide-up">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <h3 className="text-sm font-semibold text-textPrimary">Notifications</h3>
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllNotificationsRead}
                      className="text-xs text-primary hover:text-primary-hover font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-textSecondary">
                      No notifications yet
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {notifications.map(notification => (
                        <div 
                          key={notification.id} 
                          className={`px-4 py-3 hover:bg-secondary/10 transition-colors flex gap-3 ${!notification.read ? 'bg-primary/5' : ''}`}
                        >
                          <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${!notification.read ? 'bg-primary' : 'bg-transparent'}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notification.read ? 'font-medium text-textPrimary' : 'text-textSecondary'}`}>
                              {notification.title}
                            </p>
                            <p className="text-xs text-textSecondary mt-0.5 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-[10px] text-textSecondary opacity-70 mt-1">
                              {formatDistanceToNow(new Date(notification.time), { addSuffix: true })}
                            </p>
                          </div>
                          {!notification.read && (
                            <button 
                              onClick={() => markNotificationRead(notification.id)}
                              className="text-textSecondary hover:text-primary shrink-0 self-start p-1"
                              title="Mark as read"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-border" aria-hidden="true" />

          <Button onClick={onAddExpense} className="gap-2">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Expense</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
