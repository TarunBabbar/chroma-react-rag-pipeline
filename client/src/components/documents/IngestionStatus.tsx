import React from 'react';
import { Activity, Loader } from 'lucide-react';
import type { IngestFileStatus } from '../../types';

interface IngestionStatusProps {
  activeFiles: IngestFileStatus[];
  recentFiles: IngestFileStatus[];
}

export function IngestionStatus({ activeFiles, recentFiles }: IngestionStatusProps) {
  if (activeFiles.length === 0 && recentFiles.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-3">
      {/* Active processing */}
      {activeFiles.map((file) => (
        <div key={file.fileName} className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Loader size={12} className="text-amber-400 animate-spin" />
            <span className="text-xs font-medium text-slate-300 truncate">{file.fileName}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${file.progress * 100}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1">{file.stage}</p>
        </div>
      ))}

      {/* Recent events */}
      {recentFiles.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Activity size={12} className="text-slate-600" />
            <span className="text-xs text-slate-600 font-medium">Recent Activity</span>
          </div>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {recentFiles.slice(0, 5).map((file) => (
              <div key={`${file.fileName}-${file.stage}`} className="flex items-center gap-2 text-xs text-slate-600">
                <span className="w-2 h-2 rounded-full bg-slate-700 shrink-0" />
                <span className="truncate">{file.fileName}</span>
                <span className="shrink-0 text-slate-600">{file.stage}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
