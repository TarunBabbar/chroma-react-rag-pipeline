import React, { ReactNode } from 'react';

interface PanelProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Panel({ title, icon, children, className = '' }: PanelProps) {
  return (
    <div className={`flex flex-col h-full bg-slate-900/30 ${className}`}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
        {icon && <span className="text-slate-500">{icon}</span>}
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{title}</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {children}
      </div>
    </div>
  );
}
