# RAGExplorer Architecture

## Overview
Full-stack RAG pipeline visualizer. Drop PDFs → auto-ingest → vector search → LLM answer, all visible in a 3-panel React UI.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                             RAGExplorer Architecture                            │
│                                                                                 │
│  ┌─────────────────────┐    ┌──────────────────────┐    ┌───────────────────┐  │
│  │    Browser (5173)   │    │   Express Server     │    │   External APIs   │  │
│  │                     │    │      (port 3001)      │    │                   │  │
│  │  ┌───────────────┐  │    │  ┌────────────────┐  │    │  ┌─────────────┐  │  │
│  │  │  Header       │  │    │  │ File Watcher   │──┼────┼─▶│ server/data/│  │  │
│  │  │ (conn,stats)  │  │    │  │ (chokidar)     │  │    │  │   data/*    │  │  │
│  │  └───────────────┘  │    │  └────────┬───────┘  │    │  └─────────────┘  │  │
│  │  ┌───────────────┐  │    │           │           │    │                   │  │
│  │  │ Left Panel    │  │    │           ▼           │    │  ┌─────────────┐  │  │
│  │  │ Documents     │◄─┼────┼── GET /api/documents  │    │  │ ChromaDB    │  │  │
│  │  │ Ingestion SSE │◄─┼────┼── SSE /events/...     │    │  │ (127.0.0.1  │  │  │
│  │  └───────────────┘  │    │           │           │    │  │  :8000)     │  │  │
│  │  ┌───────────────┐  │    │           ▼           │    │  └──────┬──────┘  │  │
│  │  │ Center Panel  │  │    │  POST /api/query ─────┼────┼─────────┘         │  │
│  │  │ Query Input   │──┼───▶│  ┌────────────────┐  │    │                   │  │
│  │  │ Answer (MD)   │◄─┼────┼──│ generateAnswer │──┼────┼─▶ OpenRouter      │  │
│  │  │ Metadata bar  │  │    │  │ (OpenRouter)   │  │    │ (LLM API)         │  │
│  │  └───────────────┘  │    │  └────────────────┘  │    │                   │  │
│  │  ┌───────────────┐  │    │  ┌────────────────┐  │    │  ┌─────────────┐  │  │
│  │  │ Right Panel   │  │    │  │searchChunks    │──┼────┼─▶│ ChromaDB    │  │  │
│  │  │ Chunks (top4) │◄─┼────┼──│ (vector query) │  │    │  │ (collection)│  │  │
│  │  │ Score badges  │  │    │  └────────────────┘  │    │  └─────────────┘  │  │
│  │  └───────────────┘  │    │  ┌────────────────┐  │    │  ┌─────────────┐  │  │
│  │                     │    │  │generateEmbeddin │──┼────┼─▶│ OpenRouter  │  │  │
│  │  QueryClient        │    │  │ (OpenRouter)   │  │    │  │ (embedding)  │  │  │
│  │  (TanStack Query)   │    │  └────────────────┘  │    │  └─────────────┘  │  │
│  └─────────────────────┘    └──────────────────────┘    └───────────────────┘  │
│                                                                                 │
│  INGESTION FLOW (when file dropped in data/):                                  │
│  PDF/DOCX ──▶ chokidar ──▶ mammoth/pdf-parse ──▶ chunker ──▶ embed ──▶ ChromaDB│
│  SSE events: file-detected → extracting → chunking → embedding → storing → done│
│                                                                                 │
│  QUERY FLOW (user submits question):                                           │
│  question ──▶ embed ──▶ ChromaDB search(topK=4) ──▶ context ──▶ LLM ──▶ answer │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## Stack
- **Client**: React + Vite + TypeScript + Tailwind + TanStack Query + react-markdown + rehype-raw + react-syntax-highlighter
- **Server**: Express + TypeScript (compiled to dist/, run with plain `node`)
- **Vector DB**: ChromaDB (HTTP v2 API, hardcoded `http://127.0.0.1:8000`)
- **Embeddings**: OpenRouter `openai/text-embedding-3-small` (batched, batch=20)
- **LLM**: OpenRouter via OpenAI SDK (`openrouter/free` — auto-router across free models)
- **SSE**: Custom EventEmitter → EventSource for real-time ingestion progress

## Directory Structure
```
client/                          # Vite React app (port 5173)
  src/
    App.tsx                      # Orchestrator: hooks + layout (query input pinned, answer scrolls, metadata bar bottom)
    services/api.ts              # HTTP/SSE client (hardcoded localhost:3001)
    hooks/                       # useStats, useDocuments (poll 5s), useQuery, useIngestionSSE
    components/
      layout/   Header, MainLayout (3-col grid), Panel
      documents/ DocumentList, DocumentCard, IngestionStatus
      query/    QueryInput, AnswerDisplay (react-markdown + rehype-raw + syntax highlight), ContextPreview
      retrieval/ ChunkList, ChunkCard (expandable), SimilarityBadge
server/                          # Express API (port 3001)
  src/
    server.ts                    # Entry: init ChromaDB → start fileWatcher → listen
    app.ts                       # Express app: CORS, JSON, routes, errorHandler
    config/index.ts              # dotenv config loader
    routes/
      documents.ts               # GET /health, /documents, /stats, /events/ingestion (SSE)
      query.ts                   # POST /api/query (full RAG pipeline, try/catch error handling)
    services/
      fileWatcher.ts             # chokidar watching server/data/data/*.pdf/*.doc/*.docx
      ingestionPipeline.ts       # Queue-based: PDF/DOCX→text→chunks→embeddings→store
      chunker.ts                 # Text splitting (size=1000, overlap=200), fixed infinite-loop bug
      embeddings.ts              # OpenRouter client (batched, batch=20)
      chromaStore.ts             # ChromaDB HTTP v2 client
      llm.ts                     # OpenRouter via OpenAI SDK, error handling for empty choices/429
      eventBus.ts                # SSE event broadcaster
```

## Data Flow

### Ingestion
```
PDF/DOCX in server/data/data/
  → chokidar detects *.pdf/*.doc/*.docx (debounce 1s)
  → queue serializes files
  → pdf-parse (PDF) or mammoth (DOCX) → chunkDocument (size=1000, overlap=200, para→sentence→word boundary)
  → generateEmbeddings (OpenRouter text-embedding-3-small, batch 20)
  → addChunks (ChromaDB HTTP v2, collection "rag_explorer")
  → SSE events at each stage (file-detected→extracting→chunking→embedding→storing→complete)
```

### Query
```
User question in UI
  → POST /api/query { question }
  → generateEmbedding (OpenRouter text-embedding-3-small)
  → searchChunks (ChromaDB, topK=4, L2→1/(1+d) similarity)
  → build context string
  → generateAnswer (OpenRouter openrouter/free — auto-router)
  → return { answer, model, chunks[], latencyMs, tokensUsed, contextSent }
```

### Polling
- `GET /api/documents` every 5s (useDocuments)
- `GET /api/stats` every 5s (useStats)

## API Endpoints
| Method | Path | What |
|--------|------|------|
| GET | /api/health | Server + Chroma + Ollama health |
| GET | /api/documents | Doc list [{id, name, chunkCount}] |
| GET | /api/stats | {totalDocuments, totalChunks, status} |
| GET | /api/events/ingestion | SSE stream for real-time ingestion |
| POST | /api/query | {question} → {answer, model, chunks, latencyMs, tokensUsed, contextSent} |

## Critical Config (server/.env)
| Key | Value | Notes |
|-----|-------|-------|
| PORT | 3001 | Server port |
| CHROMA_DB_PATH | ./data/chromadb | NOT used by chromaStore.ts (hardcoded 127.0.0.1:8000) |
| OLLAMA_BASE_URL | http://localhost:11500 | Embeds via OpenRouter now, can remove |
| OLLAMA_EMBED_MODEL | nomic-embed-text | Legacy, unused |
| OPENROUTER_API_KEY | (exposed in .env) | Key is committed in plaintext |
| OPENROUTER_MODEL | openrouter/free | Auto-router across free models |
| DATA_DIR | ./data/data | Drops .pdf, .doc, .docx |
| FRONTEND_URL | http://localhost:5173 | CORS origin |
| CHUNK_SIZE | 1000 | Text chunk size |
| CHUNK_OVERLAP | 200 | Overlap between chunks |

## Type Mismatches (Client vs Server)
1. `/api/documents` returns `{id, name, chunkCount}` but client expects `DocumentInfo` with `status`, `pageCount`, `ingestedAt`, `error` — DocumentCard accessing `doc.status` gets `undefined`
2. `/api/stats` returns `{totalDocuments, totalChunks, status: 'ready'}` — `initializing` state unreachable
3. ChromaDB URL hardcoded in chromaStore.ts, ignores CHROMA_DB_PATH env var

## Known Issues
- **ChromaDB URL hardcoded** in chromaStore.ts (`http://127.0.0.1:8000`), ignores CHROMA_DB_PATH env var
- **Exposed API key** in committed .env file
- **`<title>client-temp</title>`** in client/index.html not updated
- **No Docker Compose**: 4 services to run manually (ChromaDB, Ollama, server, client)
- **Server crashes on unhandled query errors**: 429 rate limits from OpenRouter free tier can crash server if try/catch missing
- **Chunker had infinite-loop bug**: With overlap=200, the last chunk's `start = end - overlap` could loop forever. Fixed with early `break` on the final chunk.
