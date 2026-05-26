# AI Portfolio Chatbot

A personal website that behaves like an AI chatbot capable of answering questions about CV, portfolio, work experiences, technical skills, projects, and engineering philosophy. Built using Retrieval-Augmented Generation (RAG).

## Architecture

```
Frontend Chat UI
        ↓
Backend API
        ↓
LLM (OpenAI / Anthropic)
        ↓
Retrieval Layer (RAG)
        ↓
Knowledge Base (Vector DB)
```

## Current Progress

### ✅ Completed

- **Step 1**: Document loaders and chunking pipeline
  - Load knowledge from Markdown, JSON, YAML files
  - Chunk documents intelligently by sections
  - Generate 24 chunks from the knowledge base

- **Step 2**: Chunking pipeline (in progress)
  - Process profile, experiences, projects, snippets, FAQs
  - Validate chunk quality

- **Step 3**: Embeddings generation ✨ **NOW**
  - Generate vector embeddings using OpenAI `text-embedding-3-small`
  - Support both production (real API) and testing (mock) modes
  - 24 chunks → 1536-dimensional embeddings

### 🔲 Next

- **Step 4**: Vector database (Chroma/Qdrant)
- **Step 5**: Retrieval layer
- **Step 6**: Prompt assembly
- **Step 7**: LLM integration
- **Step 8+**: Frontend, testing, deployment

## Quick Start

### Prerequisites

- Node.js 20+
- npm
- OpenAI API key (for production embeddings)

### Setup

1. Clone repository:

```bash
git clone <repo>
cd ai-portfolio
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```bash
cp .env.example .env
# Add your OpenAI API key to .env
```

### Generate Knowledge Chunks

```bash
npm run chunk
```

Output: `knowledge/processed/chunks.json` (24 chunks)

### Generate Embeddings

**Production (requires OpenAI API key):**

```bash
npm run embed
```

**Development (mock provider, no API calls):**

```bash
npm run embed -- --mock
```

Output: `knowledge/processed/embeddings.json`

### Run Tests

```bash
npm test
npm test -- tests/rag/embeddings/embeddings.test.js
```

## Project Structure

```
ai-portfolio/
├── apps/               # Frontend (React/Next.js - future)
├── server/             # Backend
│   ├── api/            # API routes
│   ├── rag/            # RAG pipeline
│   │   ├── chunking/   # Document chunking
│   │   └── embeddings/ # Vector embeddings
│   ├── services/       # External services (LLM, Vector DB)
│   └── db/             # Database setup
├── knowledge/          # Knowledge base (human-authored)
│   ├── profile/
│   ├── experiences/
│   ├── projects/
│   ├── snippets/
│   ├── faq/
│   └── processed/      # Machine-generated (embeddings, chunks)
├── scripts/            # CLI utilities
├── tests/              # Test suite
└── docs/               # Documentation
```

## Knowledge Base Structure

```
knowledge/
├── profile/
│   └── index.yaml (name, title, skills, contact)
├── experiences/
│   ├── dana.json
│   ├── mekari.json
│   └── xtremax.json
├── projects/
│   └── ai_assistant.md
├── snippets/
│   ├── engineering_philosophy.md
│   ├── architecture.md
│   └── debugging.md
├── faq/
│   └── index.json
└── processed/
    ├── chunks.json         (24 chunks)
    ├── embeddings.json     (1536-dim vectors)
    └── metadata.json       (future)
```

## Environment Variables

```bash
# Required for production embedding generation
OPENAI_API_KEY=sk-...
```

See `.env.example` for full template.

## Documentation

- [Embeddings Setup](docs/EMBEDDINGS_SETUP.md) - How to generate and configure embeddings
- [Blueprint](plans/blueprint.md) - Original project blueprint and architecture

## Next Steps

1. ✅ Step 1-3: Document loaders, chunking, embeddings
2. ⏳ Step 4: Integrate vector database (Chroma)
3. ⏳ Step 5: Build retrieval layer
4. ⏳ Step 6-7: Prompt assembly & LLM integration
5. ⏳ Step 8: Frontend chat UI
6. ⏳ Step 9: Deployment & monitoring

## Tech Stack

### Backend

- Node.js + TypeScript
- Next.js Route Handlers or FastAPI

### Vector Search

- OpenAI `text-embedding-3-small`
- Chroma (development) or Qdrant (production)

### LLM

- OpenAI GPT-4 (recommended)
- Anthropic Claude (alternative)
- Local LLMs (optional)

### Frontend

- React / Next.js
- Tailwind CSS
- shadcn/ui

## Contributing

Each step maintains clear separation of concerns:

- `knowledge/` = human-authored truth
- `processed/` = machine-generated artifacts
- `server/` = backend logic
- `apps/` = frontend

## License

MIT
