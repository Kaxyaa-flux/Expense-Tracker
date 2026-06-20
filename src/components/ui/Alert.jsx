import React from 'react';
import { cn } from '../../utils/cn';
import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react';

export function Alert({ variant = 'info', title, description, className, ...props }) {
  const variants = {
    info: {
      container: 'bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900/50',
      icon: Info,
      iconClass: 'text-blue-500 dark:text-blue-400',
      titleClass: 'text-blue-800 dark:text-blue-300',
      descClass: 'text-blue-700 dark:text-blue-400/80',
    },
    success: {
      container: 'bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-900/50',
      icon: CheckCircle,
      iconClass: 'text-green-500 dark:text-green-400',
      titleClass: 'text-green-800 dark:text-green-300',
      descClass: 'text-green-700 dark:text-green-400/80',
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-900/50',
      icon: AlertCircle,
      iconClass: 'text-yellow-500 dark:text-yellow-400',
      titleClass: 'text-yellow-800 dark:text-yellow-300',
      descClass: 'text-yellow-700 dark:text-yellow-400/80',
    },
    error: {
      container: 'bg-accent-50 border-accent-200 dark:bg-accent-950/30 dark:border-accent-900/50',
      icon: XCircle,
      iconClass: 'text-accent-500 dark:text-accent-400',
      titleClass: 'text-accent-800 dark:text-accent-300',
      descClass: 'text-accent-700 dark:text-accent-400/80',
    },
  };

  const style = variants[variant];
  const Icon = style.icon;

  return (
    <div className={cn("p-4 rounded-xl border flex gap-3", style.container, className)} {...props}>
      <Icon className={cn("w-5 h-5 shrink-0 mt-0.5", style.iconClass)} />
      <div>
        <h5 className={cn("text-sm font-medium", style.titleClass)}>{title}</h5>
        {description && (
          <p className={cn("text-sm mt-1", style.descClass)}>{description}</p>
        )}
      </div>
    </div>
  );
}
