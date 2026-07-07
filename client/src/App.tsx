import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Header } from './components/layout/Header';
import { MainLayout } from './components/layout/MainLayout';
import { Panel } from './components/layout/Panel';
import { DocumentList } from './components/documents/DocumentList';
import { IngestionStatus } from './components/documents/IngestionStatus';
import { QueryInput } from './components/query/QueryInput';
import { AnswerDisplay } from './components/query/AnswerDisplay';
import { ContextPreview } from './components/query/ContextPreview';
import { ChunkList } from './components/retrieval/ChunkList';
import { useIngestionSSE } from './hooks/useIngestionSSE';
import { useDocuments } from './hooks/useDocuments';
import { useRagQuery } from './hooks/useQuery';
import { useStats } from './hooks/useStats';
import { Database, MessageSquare, ListTree } from 'lucide-react';

const queryClient = new QueryClient();

function AppContent() {
  const { data: stats } = useStats();
  const { data: documents, isLoading: docsLoading } = useDocuments();
  const { activeFiles, recentFiles, connected } = useIngestionSSE();
  const queryMutation = useRagQuery();

  const handleQuery = (question: string) => {
    queryMutation.mutate(question);
  };

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      <Header
        connected={connected}
        totalDocuments={stats?.totalDocuments ?? 0}
        totalChunks={stats?.totalChunks ?? 0}
      />
      <MainLayout
        leftPanel={
          <Panel title="Documents" icon={<Database size={14} />}>
            <DocumentList documents={documents ?? []} loading={docsLoading} />
            <IngestionStatus activeFiles={activeFiles} recentFiles={recentFiles} />
          </Panel>
        }
        centerPanel={
          <div className="flex flex-col h-full bg-slate-900/30">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 shrink-0">
              <span className="text-slate-500"><MessageSquare size={14} /></span>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Query & Answer</h2>
            </div>
            <div className="p-4 border-b border-slate-800/50 shrink-0">
              <QueryInput onSubmit={handleQuery} loading={queryMutation.isPending} />
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {queryMutation.isError && (
                <div className="mb-4 p-3 rounded-lg bg-red-900/20 border border-red-800/50">
                  <p className="text-sm text-red-400">{queryMutation.error?.message || 'Query failed'}</p>
                </div>
              )}
              <AnswerDisplay
                answer={queryMutation.data?.answer ?? null}
                loading={queryMutation.isPending}
                hasQuery={queryMutation.isSuccess || queryMutation.isPending}
              />
            </div>
            {(queryMutation.isSuccess || queryMutation.isPending) && (
              <div className="border-t border-slate-800/50 shrink-0">
                <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80">
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-slate-500">
                      <span className="text-slate-600">Model: </span>
                      {queryMutation.data?.model?.split('/').pop() || '...'}
                    </span>
                    {queryMutation.data?.latencyMs && (
                      <span className="text-xs text-slate-500">
                        <span className="text-slate-600">Time: </span>
                        {(queryMutation.data.latencyMs / 1000).toFixed(1)}s
                      </span>
                    )}
                    {queryMutation.data?.tokensUsed && (
                      <span className="text-xs text-slate-500">
                        <span className="text-slate-600">Tokens: </span>
                        {queryMutation.data.tokensUsed}
                      </span>
                    )}
                  </div>
                </div>
                <ContextPreview context={queryMutation.data?.contextSent ?? null} />
              </div>
            )}
          </div>
        }
        rightPanel={
          <Panel title="Retrieved Chunks" icon={<ListTree size={14} />}>
            <ChunkList
              chunks={queryMutation.data?.chunks ?? []}
              loading={queryMutation.isPending}
              hasQuery={queryMutation.isSuccess || queryMutation.isPending}
            />
          </Panel>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
