# RAG Explorer

A React-based application that demonstrates the complete **Retrieval-Augmented Generation (RAG)** pipeline. Provides a transparent, interactive view of how documents are ingested, embedded, stored, retrieved, and used by an LLM to generate answers.

## Architecture

```
RAGExplorer/
├── client/          # React + Vite + TypeScript + Tailwind
│   └── src/
│       ├── components/   # UI components (layout, documents, query, retrieval)
│       ├── hooks/        # React hooks (SSE, documents, query, stats)
│       ├── services/     # API client
│       └── types/        # TypeScript types
├── server/          # Express + TypeScript
│   └── src/
│       ├── config/       # Environment config
│       ├── routes/       # REST API routes (documents, query, events, stats)
│       ├── services/     # Core services (ingestion, chunker, embeddings, chroma, llm)
│       └── middleware/   # Error handler
│   └── data/data/         # Drop PDFs, DOC, DOCX here to ingest
├── RAGEXPLORER_ARCHITECTURE.md  # Full architecture reference
└── ragexplorer.md              # Original spec
```

## Prerequisites

1. **Node.js** v18+
2. **ChromaDB** (Python):
   ```bash
   pip install chromadb
   chroma run --path .\data\chromadb\ --host 0.0.0.0
   ```
3. **OpenRouter API key** — get one at https://openrouter.ai/ (free, no credit card)

## Setup

### Server

```bash
cd server
cp .env.example .env   # Edit .env with your OpenRouter API key and existing config
npm install
npm run dev
```

> Compiles TypeScript then runs with plain `node dist/server.js`.

### Client

```bash
cd client
npm install
npm run dev --host
```

## Usage (3 terminals)

### Terminal 1 — ChromaDB
```bash
chroma run --path .\data\chromadb\ --host 0.0.0.0
```

### Terminal 2 — Server
```bash
cd server
npm run dev
```

### Terminal 3 — Client
```bash
cd client
npm run dev --host
```

Then open `http://localhost:5173` in your browser.

![RAG Pipeline UI](screenshot.png)

*Three-panel UI showing document ingestion, query input, retrieved chunks with similarity scores, and LLM answer.*

3. Drop a PDF, DOC, or DOCX into `server/data/data/`.
4. Watch the live ingestion pipeline in the left panel (extracting → chunking → embedding → storing).
5. Ask a question in the center panel — answer renders with full markdown (tables, code blocks, lists).
6. See the top-4 retrieved chunks ranked by similarity score in the right panel (expandable cards).

## UI Layout

Three-panel layout:
- **Left**: Documents list + live ingestion progress via SSE
- **Center**: Query input (pinned top), scrollable answer with markdown rendering, metadata bar (model/time/tokens) pinned at bottom
- **Right**: Retrieved chunks with similarity badges, relevance bars, and expandable text

## API Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/health` | Health + ChromaDB connectivity |
| GET | `/api/documents` | List all ingested documents |
| GET | `/api/stats` | Aggregate stats |
| POST | `/api/query` | Run RAG pipeline |
| GET | `/api/events/ingestion` | SSE ingestion stream |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Server port |
| `CHROMA_COLLECTION_NAME` | `rag_explorer` | ChromaDB collection name |
| `OLLAMA_BASE_URL` | `http://localhost:11500` | Ollama endpoint (legacy, unused) |
| `OPENROUTER_API_KEY` | — | OpenRouter API key |
| `OPENROUTER_MODEL` | `openrouter/free` | LLM model (auto-router across free models) |
| `CHUNK_SIZE` | `1000` | Characters per chunk |
| `CHUNK_OVERLAP` | `200` | Overlap between chunks |
| `MAX_TOKENS` | `1024` | Max LLM response tokens |
| `FRONTEND_URL` | `http://localhost:5173` | CORS origin |

## Data Flow

### Ingestion (file → vector store)
```
PDF/DOCX → chokidar → mammoth/pdf-parse → chunker (size=1000, overlap=200)
  → OpenRouter embeddings (text-embedding-3-small, batch=20)
  → ChromaDB (collection "rag_explorer")
```

### Query (question → answer)
```
Question → OpenRouter embedding → ChromaDB vector search (topK=4)
  → context building → OpenRouter LLM (openrouter/free) → answer + chunks
```

## Known Quirks

- **OOM on first run**: The chunker had an infinite-loop bug with overlap=200 on small texts. Fixed with early break on final chunk.
- **429 rate limits**: OpenRouter free tier has daily limits. Wait or add credits.
- **First run after switching embedding providers**: Delete the ChromaDB collection if dimensions mismatch (old Ollama embeddings = 3d, OpenRouter = 1536d). Server creates a new one automatically.
