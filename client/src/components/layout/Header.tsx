import React from 'react';

interface HeaderProps {
  connected: boolean;
  totalDocuments: number;
  totalChunks: number;
}

export function Header({ connected, totalDocuments, totalChunks }: HeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-emerald-400">RAG</span>
            <span className="text-xl font-light text-slate-400">Explorer</span>
          </div>
          <span className="text-xs text-slate-600">|</span>
          <span className="text-xs text-slate-500">Retrieval-Augmented Generation Pipeline Visualizer</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>{totalDocuments} documents</span>
            <span>{totalChunks} chunks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-500'}`} />
            <span className="text-xs text-slate-500">{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
