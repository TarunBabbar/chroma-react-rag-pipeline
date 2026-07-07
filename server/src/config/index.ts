import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  chromaDbPath: process.env.CHROMA_DB_PATH || './data/chromadb',
  chromaCollectionName: process.env.CHROMA_COLLECTION_NAME || 'rag_explorer',

  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11500',
  ollamaEmbedModel: process.env.OLLAMA_EMBED_MODEL || 'nomic-embed-text',

  openrouterApiKey: process.env.OPENROUTER_API_KEY || '',
  openrouterModel: process.env.OPENROUTER_MODEL || 'openai/gpt-oss-120b:free',
  openrouterBaseUrl: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',

  chunkSize: parseInt(process.env.CHUNK_SIZE || '1000', 10),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP || '200', 10),

  dataDir: path.resolve(process.env.DATA_DIR || './data/data'),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  maxTokens: parseInt(process.env.MAX_TOKENS || '1024', 10),
};
