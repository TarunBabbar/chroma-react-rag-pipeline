export interface ChunkMetadata {
  documentName: string;
  pageNumber: number;
  chunkIndex: number;
  totalChunks: number;
  charStart: number;
  charEnd: number;
  ingestedAt: string;
  chunkSize: number;
}

export type IngestStage =
  | 'file-detected'
  | 'extracting'
  | 'chunking'
  | 'embedding'
  | 'storing'
  | 'complete'
  | 'error';

export interface IngestEvent {
  fileName: string;
  stage: IngestStage;
  progress: number;
  chunkCount?: number;
  currentChunk?: number;
  totalChunks?: number;
  durationMs?: number;
  error?: string;
}

export interface RetrievedChunk {
  id: string;
  text: string;
  documentName: string;
  pageNumber: number;
  chunkIndex: number;
  score: number;
  metadata: ChunkMetadata;
}

export interface QueryResponse {
  answer: string;
  model: string;
  chunks: RetrievedChunk[];
  latencyMs: number;
  tokensUsed: number;
  contextSent: string;
}

export interface DocumentInfo {
  id: string;
  name: string;
  chunkCount: number;
  pageCount: number;
  status: 'pending' | 'processing' | 'ready' | 'error';
  ingestedAt: string;
  error?: string;
}

export interface AppStats {
  totalDocuments: number;
  totalChunks: number;
  status: 'initializing' | 'ready' | 'error';
}

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }
}
