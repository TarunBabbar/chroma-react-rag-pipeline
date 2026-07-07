import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { config } from '../config';
import { eventBus } from './eventBus';
import { chunkDocument } from './chunker';
import { generateEmbeddings } from './embeddings';
import { addChunks } from './chromaStore';
import { ChunkMetadata, IngestEvent } from '../types';

async function extractText(filePath: string, ext: string): Promise<{ text: string; pageCount: number }> {
  if (ext === '.pdf') {
    const fileBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(fileBuffer);
    return { text: pdfData.text, pageCount: pdfData.numpages || 1 };
  }
  // .doc / .docx
  const result = await mammoth.extractRawText({ path: filePath });
  return { text: result.value, pageCount: 1 };
}

const processingQueue: string[] = [];
let isProcessing = false;

function emit(fileName: string, stage: IngestEvent['stage'], extra: Partial<IngestEvent> = {}): void {
  eventBus.emitIngestEvent({
    fileName,
    stage,
    progress: extra.progress ?? 0,
    ...extra,
  });
}

export async function ingestFile(filePath: string): Promise<void> {
  const fileName = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();

  try {
    const startTime = Date.now();
    emit(fileName, 'extracting', { progress: 0.1 });

    // Step 1: Extract text from PDF, DOC, or DOCX
    const { text, pageCount } = await extractText(filePath, ext);

    if (!text || text.trim().length === 0) {
      emit(fileName, 'error', { error: 'No text content found in PDF', progress: 0 });
      return;
    }

    emit(fileName, 'chunking', { progress: 0.3 });

    // Step 2: Chunk the text
    const chunks = chunkDocument(text, 1);
    const totalChunks = chunks.length;

    if (totalChunks === 0) {
      emit(fileName, 'error', { error: 'Chunking produced zero chunks', progress: 0 });
      return;
    }

    emit(fileName, 'embedding', {
      currentChunk: 0,
      totalChunks,
      progress: 0.5,
    });

    // Step 3: Generate embeddings (batched inside generateEmbeddings)
    const texts = chunks.map((c) => c.text);
    const embeddings = await generateEmbeddings(texts);

    emit(fileName, 'storing', {
      currentChunk: totalChunks,
      totalChunks,
      progress: 0.8,
    });

    // Step 4: Store in ChromaDB
    const timestamp = new Date().toISOString();
    const chunkMetadata: ChunkMetadata[] = chunks.map((chunk, i) => ({
      documentName: fileName,
      pageNumber: chunk.pageNumber,
      chunkIndex: i,
      totalChunks,
      charStart: chunk.charStart,
      charEnd: chunk.charEnd,
      ingestedAt: timestamp,
      chunkSize: config.chunkSize,
    }));

    await addChunks(
      chunkMetadata.map((m, i) => ({ text: texts[i], metadata: m })),
      embeddings
    );

    const durationMs = Date.now() - startTime;
    emit(fileName, 'complete', {
      chunkCount: totalChunks,
      durationMs,
      progress: 1.0,
    });

    console.log(`[Ingestion] ${fileName}: ${totalChunks} chunks in ${durationMs}ms`);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    console.error(`[Ingestion] Error processing ${fileName}:`, errorMsg);
    emit(fileName, 'error', { error: errorMsg, progress: 0 });
  }
}

async function processNext(): Promise<void> {
  if (isProcessing || processingQueue.length === 0) return;

  isProcessing = true;
  const filePath = processingQueue.shift()!;

  try {
    await ingestFile(filePath);
  } finally {
    isProcessing = false;
    processNext(); // Process next in queue
  }
}

export function enqueueFile(filePath: string): void {
  if (!processingQueue.includes(filePath)) {
    processingQueue.push(filePath);
    processNext();
  }
}

export function getQueueLength(): number {
  return processingQueue.length;
}

export function getQueueStatus(): { queueLength: number; isProcessing: boolean } {
  return {
    queueLength: processingQueue.length,
    isProcessing,
  };
}
