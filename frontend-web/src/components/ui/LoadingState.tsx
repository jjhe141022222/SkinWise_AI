import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Loading clinical workspace...',
}) => (
  <div className="clinical-card flex flex-col items-center justify-center gap-3 p-10 text-center">
    <Loader2 className="h-6 w-6 animate-spin text-forest" />
    <span className="text-xs font-medium text-ink-muted">{label}</span>
  </div>
);
