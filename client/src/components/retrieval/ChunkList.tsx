import React from 'react';
import { ChunkCard } from './ChunkCard';
import type { RetrievedChunk } from '../../types';
import { SearchX } from 'lucide-react';

interface ChunkListProps {
  chunks: RetrievedChunk[];
  loading: boolean;
  hasQuery: boolean;
}

export function ChunkList({ chunks, loading, hasQuery }: ChunkListProps) {
  if (!hasQuery) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <SearchX size={32} className="text-slate-800 mb-3" />
        <p className="text-sm text-slate-600">No results yet</p>
        <p className="text-xs text-slate-700 mt-1">Submitted queries will show retrieved chunks here</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 rounded-lg bg-slate-800/30 animate-pulse" />
        ))}
      </div>
    );
  }

  if (chunks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <SearchX size={32} className="text-slate-700 mb-3" />
        <p className="text-sm text-slate-600">No relevant chunks found</p>
        <p className="text-xs text-slate-700 mt-1">Try a different question or ingest more documents</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-600">
        Retrieved {chunks.length} chunks
      </p>
      {chunks.map((chunk, i) => (
        <ChunkCard key={chunk.id} chunk={chunk} rank={i + 1} />
      ))}
    </div>
  );
}
