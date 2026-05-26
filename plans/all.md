# AI Assistant Portfolio Plan

## Project Overview

Build a personal AI portfolio chatbot using Retrieval-Augmented Generation (RAG). The system must retrieve relevant knowledge from structured files, generate embeddings, perform semantic search, and answer questions about the portfolio, experience, skills, and engineering philosophy.

## Completed Plans

### Step 1 — Prepare the knowledge base

- Create structured knowledge content in `knowledge/`
- Organize by:
  - `profile/`
  - `experiences/`
  - `projects/`
  - `snippets/`
  - `faq/`
  - `raw/`
- Add processed artifact folder: `knowledge/processed/`

### Step 2 — Build the chunking pipeline

- Implemented document loaders for YAML, JSON, Markdown, and FAQ
- Created chunkers for:
  - profile documents
  - experience JSON files
  - markdown content
  - FAQ Q&A entries
- Added ingestion entrypoint: `scripts/ingest.js`
- Emit canonical chunk output: `knowledge/processed/chunks.json`
- Added tests for document loading and chunk generation
- Verified with `npm run chunk` and `npm test`

## Next planned steps

1. Generate embeddings for chunks
2. Store vectors in a vector database or local store
3. Build retrieval and reranking logic
4. Assemble prompt construction for the LLM
5. Add the LLM integration layer
6. Build a chat frontend UI
7. Add utility commands and developer tooling

## Notes

- The current implementation satisfies Step 2.
- Optional improvements such as a CLI wrapper for ingestion and richer chunk metadata are noted for later work after mandatory tasks are complete.
