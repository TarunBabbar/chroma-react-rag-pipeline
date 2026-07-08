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

## UI Overview

![RAG Pipeline UI](screenshot.svg)

The application features a clean, three-panel dashboard designed for transparency in the RAG pipeline:

### Layout

- **Left Panel — Documents**:
  - Upload and manage documents (PDF, DOC, DOCX)
  - Real-time ingestion progress with live status updates via Server-Sent Events (SSE)
  - Shows document count, chunk count, and connection status
  - Visual progress bars indicating ingestion completion

- **Center Panel — Query & Answer**:
  - **Query Input** (pinned top): Type your question to search across ingested documents
  - **Answer Display** (scrollable): LLM-generated answer with full markdown rendering (tables, code blocks, lists, bold, italics)
  - **Metadata Bar** (pinned bottom): Shows model used, response time, and token count
  - Context preview toggle: View the exact context sent to the LLM

- **Right Panel — Retrieved Chunks**:
  - Top-4 most relevant chunks ranked by semantic similarity
  - **Similarity Badge**: Colored badge (green 90%+, amber 60-90%, red <60%) showing relevance score
  - **Relevance Bar**: Visual indicator of match strength
  - **Expandable Cards**: Click to expand full chunk text with document source

### Quick Start

1. Drop a PDF, DOC, or DOCX into `server/data/data/`
2. Watch the live ingestion pipeline in the left panel (extracting → chunking → embedding → storing)
3. Ask a question in the center panel — answer renders with full markdown
4. See the top-4 retrieved chunks ranked by similarity score in the right panel

## API Endpoints

| Method | Path                    | Purpose                        |
| ------ | ----------------------- | ------------------------------ |
| GET    | `/api/health`           | Health + ChromaDB connectivity |
| GET    | `/api/documents`        | List all ingested documents    |
| GET    | `/api/stats`            | Aggregate stats                |
| POST   | `/api/query`            | Run RAG pipeline               |
| GET    | `/api/events/ingestion` | SSE ingestion stream           |

## Environment Variables

| Variable                 | Default                  | Description                                |
| ------------------------ | ------------------------ | ------------------------------------------ |
| `PORT`                   | `3001`                   | Server port                                |
| `CHROMA_COLLECTION_NAME` | `rag_explorer`           | ChromaDB collection name                   |
| `OLLAMA_BASE_URL`        | `http://localhost:11500` | Ollama endpoint (legacy, unused)           |
| `OPENROUTER_API_KEY`     | —                        | OpenRouter API key                         |
| `OPENROUTER_MODEL`       | `openrouter/free`        | LLM model (auto-router across free models) |
| `CHUNK_SIZE`             | `1000`                   | Characters per chunk                       |
| `CHUNK_OVERLAP`          | `200`                    | Overlap between chunks                     |
| `MAX_TOKENS`             | `1024`                   | Max LLM response tokens                    |
| `FRONTEND_URL`           | `http://localhost:5173`  | CORS origin                                |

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
