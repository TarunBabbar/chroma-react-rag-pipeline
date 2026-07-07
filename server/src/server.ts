import app from './app';
import { config } from './config';
import { initChromaStore, startFileWatcher, enqueueFile } from './services';

async function main(): Promise<void> {
  console.log('╔══════════════════════════════════════╗');
  console.log('║        RAG Explorer Server           ║');
  console.log('╚══════════════════════════════════════╝');

  // Initialize ChromaDB
  console.log('\n[Init] Connecting to ChromaDB...');
  await initChromaStore();
  console.log('[Init] ChromaDB connected');

  // Start file watcher
  startFileWatcher((filePath) => {
    enqueueFile(filePath);
  });
  console.log(`[Init] Watching ${config.dataDir} for PDF/DOC/DOCX files`);

  // Start Express server
  app.listen(config.port, () => {
    console.log(`\n[Server] Running on http://localhost:${config.port}`);
    console.log(`[Server] Frontend URL: ${config.frontendUrl}`);
    console.log(`[Server] OpenRouter model: ${config.openrouterModel} (auto-router across free models)`);
    console.log(`[Server] Embedding model: openai/text-embedding-3-small (via OpenRouter)`);
    console.log(`[Server] Chunk size: ${config.chunkSize}, Overlap: ${config.chunkOverlap}`);
    console.log(`\n[Ready] Drop PDF/DOC/DOCX files into ${config.dataDir} to begin ingestion.`);
  });
}

main().catch((err) => {
  console.error('[Fatal] Failed to start server:', err);
  process.exit(1);
});
