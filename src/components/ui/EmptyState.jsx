import React from 'react';
import { cn } from '../../utils/cn';

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center min-h-[300px] border border-dashed border-border rounded-xl bg-surface", className)}>
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mb-4 text-primary">
          <Icon className="w-8 h-8" />
        </div>
      )}
      <h3 className="text-lg font-medium text-textPrimary mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-textSecondary max-w-sm mb-6">{description}</p>
      )}
      {action && (
        <div>{action}</div>
      )}
    </div>
  );
}
