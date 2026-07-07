import { config } from '../config';
import { ChunkMetadata, RetrievedChunk, AppError } from '../types';

const CHROMA_URL = 'http://127.0.0.1:8000';
const BASE = `${CHROMA_URL}/api/v2/tenants/default_tenant/databases/default_database`;

let collectionId: string | null = null;

async function api(method: string, path: string, body?: unknown): Promise<any> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ChromaDB ${method} ${path}: ${res.status} ${text}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

function collectionPath(suffix: string = ''): string {
  if (!collectionId) throw new AppError('ChromaDB not initialized', 500, 'CHROMA_NOT_INITIALIZED');
  return `/collections/${collectionId}${suffix}`;
}

export async function initChromaStore(): Promise<void> {
  try {
    // Check if collection exists
    const collections: any[] = await api('GET', '/collections');
    const existing = collections.find((c: any) => c.name === config.chromaCollectionName);

    if (existing) {
      collectionId = existing.id;
    } else {
      const created: any = await api('POST', '/collections', {
        name: config.chromaCollectionName,
        metadata: { description: 'RAG Explorer document chunks' },
      });
      collectionId = created.id;
    }

    console.log(`[ChromaDB] Connected to ${CHROMA_URL}, collection: ${config.chromaCollectionName} (${collectionId})`);
  } catch (err) {
    console.error('Failed to connect to ChromaDB:', err);
    throw new AppError(
      'Cannot connect to ChromaDB. Ensure chroma is running (chroma run --path ./data/chromadb)',
      502,
      'CHROMA_CONNECTION_ERROR'
    );
  }
}

export async function addChunks(
  chunks: { text: string; metadata: ChunkMetadata }[],
  embeddings: number[][]
): Promise<string[]> {
  const ids = chunks.map((_, i) =>
    `${chunks[i].metadata.documentName}-${chunks[i].metadata.chunkIndex}`
  );
  const metadatas = chunks.map((c) => ({
    documentName: c.metadata.documentName,
    pageNumber: c.metadata.pageNumber,
    chunkIndex: c.metadata.chunkIndex,
    totalChunks: c.metadata.totalChunks,
    charStart: c.metadata.charStart,
    charEnd: c.metadata.charEnd,
    ingestedAt: c.metadata.ingestedAt,
    chunkSize: c.metadata.chunkSize,
  }));
  const documents = chunks.map((c) => c.text);

  await api('POST', collectionPath('/add'), {
    ids,
    embeddings,
    metadatas,
    documents,
  });

  return ids;
}

export async function searchChunks(
  queryEmbedding: number[],
  topK: number = 4
): Promise<RetrievedChunk[]> {
  const results: any = await api('POST', collectionPath('/query'), {
    query_embeddings: [queryEmbedding],
    n_results: topK,
    include: ['documents', 'metadatas', 'distances'],
  });

  if (!results.documents || !results.metadatas || !results.distances) {
    return [];
  }

  const docs = results.documents[0] || [];
  const metas = results.metadatas[0] || [];
  const dists = results.distances[0] || [];
  const ids = results.ids[0] || [];

  return docs.map((text: string | null, i: number) => {
    const meta = (metas[i] || {}) as Record<string, unknown>;
    const distance = typeof dists[i] === 'number' ? dists[i] : 1;
    const score = Math.round((1 / (1 + distance)) * 100) / 100;

    return {
      id: ids[i] || `chunk-${i}`,
      text: text || '',
      documentName: (meta.documentName as string) || 'unknown',
      pageNumber: (meta.pageNumber as number) || 1,
      chunkIndex: (meta.chunkIndex as number) || i,
      score,
      metadata: {
        documentName: (meta.documentName as string) || 'unknown',
        pageNumber: (meta.pageNumber as number) || 1,
        chunkIndex: (meta.chunkIndex as number) || i,
        totalChunks: (meta.totalChunks as number) || 0,
        charStart: (meta.charStart as number) || 0,
        charEnd: (meta.charEnd as number) || 0,
        ingestedAt: (meta.ingestedAt as string) || '',
        chunkSize: (meta.chunkSize as number) || 0,
      },
    };
  });
}

export async function getDocumentList(): Promise<
  { id: string; name: string; chunkCount: number }[]
> {
  try {
    const results: any = await api('POST', collectionPath('/get'), {
      include: ['metadatas'],
    });

    const docMap = new Map<string, { name: string; count: number }>();
    for (const meta of results.metadatas || []) {
      const m = meta as Record<string, unknown>;
      const name = (m.documentName as string) || 'unknown';
      if (!docMap.has(name)) {
        docMap.set(name, { name, count: 0 });
      }
      docMap.get(name)!.count++;
    }

    return Array.from(docMap.values()).map((d, i) => ({
      id: `doc-${i}`,
      name: d.name,
      chunkCount: d.count,
    }));
  } catch {
    return [];
  }
}

export async function getCollectionStats(): Promise<{ totalDocuments: number; totalChunks: number }> {
  try {
    const docs = await getDocumentList();
    const results: any = await api('POST', collectionPath('/get'), {
      include: ['metadatas'],
    });
    return {
      totalDocuments: docs.length,
      totalChunks: (results.ids || []).length,
    };
  } catch {
    return { totalDocuments: 0, totalChunks: 0 };
  }
}

export async function checkChromaHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${CHROMA_URL}/api/v2/heartbeat`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}
