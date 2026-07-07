import React from 'react';
import { DocumentCard } from './DocumentCard';
import type { DocumentInfo } from '../../types';
import { FileQuestion } from 'lucide-react';

interface DocumentListProps {
  documents: DocumentInfo[];
  loading: boolean;
}

export function DocumentList({ documents, loading }: DocumentListProps) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-lg bg-slate-800/30 animate-pulse" />
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileQuestion size={32} className="text-slate-700 mb-3" />
        <p className="text-sm text-slate-600">No documents ingested</p>
        <p className="text-xs text-slate-700 mt-1">Drop PDFs into server/data/data/</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => (
        <DocumentCard key={doc.id} doc={doc} />
      ))}
    </div>
  );
}
