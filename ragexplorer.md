# RAG Explorer

## Overview

Build a React-based application that demonstrates the complete **Retrieval-Augmented Generation (RAG)** pipeline. The application should provide a transparent, interactive view of how documents are ingested, embedded, stored, retrieved, and used by an LLM to generate answers.

The goal is to help users understand every stage of the RAG workflow rather than simply providing responses.

---

# Features

## 1. Document Ingestion

The application should monitor the `data/data` directory for PDF files.

Whenever a new PDF is added:

1. Parse the PDF.
2. Extract the text.
3. Split the content into meaningful chunks.
4. Generate embeddings for each chunk using the **Nomic Embed** model.
5. Store the chunks and their embeddings in a local **ChromaDB** instance.

The entire ingestion process should happen automatically without requiring any manual action.

---

## 2. Vector Database

Use **ChromaDB** as the local vector database.

Each stored record should include:

- Chunk text
- Embedding vector
- Document name
- Page number
- Chunk ID
- Any additional metadata that may be useful during retrieval

---

## 3. Query Pipeline

When a user submits a question:

1. Generate an embedding for the user's query.
2. Search ChromaDB using semantic similarity.
3. Retrieve the **Top 4** most relevant chunks.
4. Send the retrieved chunks along with the user's question to the LLM.
5. Generate the final answer using **OpenRouter** (openai/gpt-oss-120b:free or another supported model).

---

## 4. Retrieval Explorer

One of the primary goals of this application is transparency.

The UI should clearly display the retrieval process.

### Display

- User's question
- Generated query embedding (optional)
- Top 4 retrieved chunks
- Similarity score for each chunk
- Document name
- Page number
- Chunk ID
- Context sent to the LLM (optional but recommended)
- Final generated answer

This allows users to understand exactly why specific information was retrieved.

---

## 5. User Interface

The UI should be clean, modern, and easy to understand.

Suggested layout:

### Left Panel

- Uploaded documents
- Ingestion status
- Number of chunks
- Total embeddings stored

### Center Panel

- Query input
- Generated answer

### Right Panel

- Retrieved chunks
- Similarity scores
- Metadata
- Retrieval details

---

## 6. Technology Stack

### Frontend

- React
- TypeScript
- Tailwind CSS (preferred)

### Backend

- Node.js
- Express (optional)

### Embeddings

- Nomic Embed

### Vector Database

- ChromaDB (Local)

### LLM

- Groq API
- OpenAI GPT-OSS 120B (preferred)

---

# Workflow

```text
PDF
 │
 ▼
Extract Text
 │
 ▼
Chunk Document
 │
 ▼
Generate Embeddings
 │
 ▼
Store in ChromaDB
 │
 ▼
─────────────────────────────

User Question
 │
 ▼
Generate Query Embedding
 │
 ▼
Similarity Search
 │
 ▼
Retrieve Top 4 Chunks
 │
 ▼
Send Context + Question to LLM
 │
 ▼
Generate Final Answer
 │
 ▼
Display Answer + Retrieval Details
```

---

# Educational Goal

The application should make every stage of the RAG pipeline visible to the user.

Users should be able to understand:

- How PDFs are ingested
- How documents are chunked
- How embeddings are generated
- How vectors are stored
- How semantic search works
- Why certain chunks were retrieved
- How retrieved context is passed to the LLM
- How the final answer is generated

Rather than acting as a simple chatbot, the application should function as a **RAG Explorer**, providing a complete and transparent view of the Retrieval-Augmented Generation process.

---

# Future Enhancements (Optional)

- Support multiple documents
- Filter search by document
- Highlight matching text within retrieved chunks
- Visualize embedding vectors
- Compare different embedding models
- Compare retrieval strategies
- Support hybrid search (keyword + vector search)
- Configurable chunk size and overlap
- Display retrieval latency and performance metrics
- Conversation history with contextual retrieval