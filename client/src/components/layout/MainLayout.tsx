import React from 'react';

interface MainLayoutProps {
  leftPanel: React.ReactNode;
  centerPanel: React.ReactNode;
  rightPanel: React.ReactNode;
}

export function MainLayout({ leftPanel, centerPanel, rightPanel }: MainLayoutProps) {
  return (
    <div className="flex-1 grid grid-cols-[320px_1fr_380px] divide-x divide-slate-800 overflow-hidden">
      <div className="overflow-hidden">{leftPanel}</div>
      <div className="overflow-hidden">{centerPanel}</div>
      <div className="overflow-hidden">{rightPanel}</div>
    </div>
  );
}
