import React, { useState } from 'react';
import { SimilarityBadge } from './SimilarityBadge';
import { FileText, Hash, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { RetrievedChunk } from '../../types';

interface ChunkCardProps {
  chunk: RetrievedChunk;
  rank: number;
}

export function ChunkCard({ chunk, rank }: ChunkCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isLong = chunk.text.length > 300;

  return (
    <div className={`p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-colors ${expanded ? 'border-emerald-700/50' : ''}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-700 text-xs font-bold text-slate-400">
            {rank}
          </span>
          <SimilarityBadge score={chunk.score} />
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
        <div className="flex items-center gap-1">
          <FileText size={11} />
          <span className="truncate max-w-[140px]">{chunk.documentName}</span>
        </div>
        <div className="flex items-center gap-1">
          <BookOpen size={11} />
          <span>p.{chunk.pageNumber}</span>
        </div>
        <div className="flex items-center gap-1">
          <Hash size={11} />
          <span>{chunk.chunkIndex}</span>
        </div>
      </div>

      <div
        className={`text-xs text-slate-400 leading-relaxed whitespace-pre-wrap ${!expanded && isLong ? 'line-clamp-4' : ''}`}
      >
        {chunk.text}
      </div>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 mt-1.5 text-xs text-emerald-500 hover:text-emerald-400 transition-colors"
        >
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {expanded ? 'Show less' : `Show more (${chunk.text.length} chars)`}
        </button>
      )}

      {/* Relevance bar */}
      <div className="mt-2 w-full h-1 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            chunk.score >= 0.7
              ? 'bg-emerald-500'
              : chunk.score >= 0.5
                ? 'bg-amber-500'
                : 'bg-red-500'
          }`}
          style={{ width: `${chunk.score * 100}%` }}
        />
      </div>
    </div>
  );
}
