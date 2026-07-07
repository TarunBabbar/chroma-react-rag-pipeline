export interface DocumentInfo {
  id: string;
  name: string;
  chunkCount: number;
  status: 'pending' | 'processing' | 'ready' | 'error';
  error?: string;
}

export interface RetrievedChunk {
  id: string;
  text: string;
  documentName: string;
  pageNumber: number;
  chunkIndex: number;
  score: number;
  metadata: {
    documentName: string;
    pageNumber: number;
    chunkIndex: number;
    totalChunks: number;
    charStart: number;
    charEnd: number;
    ingestedAt: string;
    chunkSize: number;
  };
}

export interface QueryResult {
  answer: string;
  model: string;
  chunks: RetrievedChunk[];
  latencyMs: number;
  tokensUsed: number;
  contextSent: string;
}

export interface IngestEvent {
  fileName: string;
  stage: 'file-detected' | 'extracting' | 'chunking' | 'embedding' | 'storing' | 'complete' | 'error';
  progress: number;
  chunkCount?: number;
  currentChunk?: number;
  totalChunks?: number;
  durationMs?: number;
  error?: string;
}

export interface AppStats {
  totalDocuments: number;
  totalChunks: number;
  status: 'initializing' | 'ready' | 'error';
}

export interface IngestFileStatus {
  fileName: string;
  stage: string;
  progress: number;
  error?: string;
  done: boolean;
}
