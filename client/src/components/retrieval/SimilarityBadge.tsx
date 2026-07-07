import React from 'react';

interface SimilarityBadgeProps {
  score: number;
}

export function SimilarityBadge({ score }: SimilarityBadgeProps) {
  const pct = (score * 100).toFixed(1);
  const color =
    score >= 0.7
      ? 'bg-emerald-900/50 text-emerald-400 border-emerald-700/50'
      : score >= 0.5
        ? 'bg-amber-900/50 text-amber-400 border-amber-700/50'
        : 'bg-red-900/50 text-red-400 border-red-700/50';

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${color}`}>
      {pct}%
    </span>
  );
}
