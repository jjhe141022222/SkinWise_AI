import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="clinical-card flex flex-col items-center justify-center p-10 text-center">
    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-beige text-forest">
      <Inbox className="h-5 w-5" />
    </div>
    <h3 className="text-sm font-semibold text-ink">{title}</h3>
    <p className="mt-1 max-w-md text-xs text-ink-muted">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
