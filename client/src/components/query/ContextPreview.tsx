import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Code } from 'lucide-react';

interface ContextPreviewProps {
  context: string | null;
}

export function ContextPreview({ context }: ContextPreviewProps) {
  const [open, setOpen] = useState(false);

  if (!context) return null;

  return (
    <div className="mt-4">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-400 transition-colors"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <Code size={12} />
        <span>Context sent to LLM ({context.length} chars)</span>
      </button>
      {open && (
        <pre className="mt-2 p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-500 overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap font-mono">
          {context}
        </pre>
      )}
    </div>
  );
}
