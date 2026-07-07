import React from 'react';
import { FileText, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import type { DocumentInfo } from '../../types';

interface DocumentCardProps {
  doc: DocumentInfo;
}

export function DocumentCard({ doc }: DocumentCardProps) {
  const statusIcon = {
    ready: <CheckCircle size={14} className="text-emerald-400" />,
    processing: <Clock size={14} className="text-amber-400" />,
    pending: <Clock size={14} className="text-slate-500" />,
    error: <AlertCircle size={14} className="text-red-400" />,
  };

  const statusLabel = {
    ready: 'Ready',
    processing: 'Processing',
    pending: 'Pending',
    error: 'Error',
  };

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-colors">
      <FileText size={16} className="text-slate-500 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-200 truncate">{doc.name}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
          <span>{doc.chunkCount} chunks</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5" title={statusLabel[doc.status]}>
        {statusIcon[doc.status]}
        <span className="text-xs text-slate-500">{statusLabel[doc.status]}</span>
      </div>
    </div>
  );
}
