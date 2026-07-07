import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { IngestEvent, IngestFileStatus } from '../types';

export function useIngestionSSE() {
  const [fileStatuses, setFileStatuses] = useState<Map<string, IngestFileStatus>>(new Map());
  const [connected, setConnected] = useState(false);

  const updateFile = useCallback((fileName: string, update: Partial<IngestFileStatus>) => {
    setFileStatuses((prev) => {
      const next = new Map(prev);
      const existing = next.get(fileName) || { fileName, stage: '', progress: 0, done: false };
      next.set(fileName, { ...existing, ...update });
      return next;
    });
  }, []);

  useEffect(() => {
    const es = api.getEventSource('/events/ingestion');

    es.onopen = () => setConnected(true);

    const stageHandlers: Record<string, (data: IngestEvent) => void> = {
      'file-detected': (data) => {
        updateFile(data.fileName, { fileName: data.fileName, stage: 'File detected', progress: 0, done: false });
      },
      extracting: (data) => {
        updateFile(data.fileName, { stage: 'Extracting text...', progress: 0.1 });
      },
      chunking: (data) => {
        updateFile(data.fileName, { stage: `Chunking (${data.chunkCount} chunks)`, progress: 0.3 });
      },
      embedding: (data) => {
        const pct = data.currentChunk && data.totalChunks
          ? 0.3 + (data.currentChunk / data.totalChunks) * 0.4
          : 0.5;
        updateFile(data.fileName, {
          stage: `Embedding (${data.currentChunk || 0}/${data.totalChunks || 0})`,
          progress: pct,
        });
      },
      storing: (data) => {
        const pct = data.currentChunk && data.totalChunks
          ? 0.7 + (data.currentChunk / data.totalChunks) * 0.2
          : 0.8;
        updateFile(data.fileName, { stage: `Storing (${data.currentChunk || 0}/${data.totalChunks || 0})`, progress: pct });
      },
      complete: (data) => {
        updateFile(data.fileName, {
          stage: `Complete (${data.chunkCount} chunks, ${data.durationMs}ms)`,
          progress: 1,
          done: true,
        });
      },
      error: (data) => {
        updateFile(data.fileName, { stage: `Error: ${data.error}`, progress: 0, done: true, error: data.error });
      },
    };

    for (const [eventType, handler] of Object.entries(stageHandlers)) {
      es.addEventListener(eventType, ((e: MessageEvent) => {
        const data = JSON.parse(e.data) as IngestEvent;
        handler(data);
      }) as EventListener);
    }

    es.onerror = () => {
      setConnected(false);
    };

    return () => {
      es.close();
    };
  }, [updateFile]);

  const activeFiles = Array.from(fileStatuses.values()).filter((f) => !f.done);
  const recentFiles = Array.from(fileStatuses.values()).slice(-10).reverse();

  return { fileStatuses, activeFiles, recentFiles, connected };
}
