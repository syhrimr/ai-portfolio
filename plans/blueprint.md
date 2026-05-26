# AI Portfolio Chatbot — Project Blueprint

## Project Goal

Build a personal website that behaves like an AI chatbot capable of answering questions about:

- CV
- Portfolio
- Work experiences
- Technical skills
- Projects
- Engineering philosophy
- Career history

The system should use Retrieval-Augmented Generation (RAG), where the AI retrieves relevant information from a structured personal knowledge base before generating responses.

---

# High-Level Architecture

```text
Frontend Chat UI
        ↓
Backend API
        ↓
LLM (OpenAI / Anthropic / local model)
        ↓
Retrieval Layer (RAG)
        ↓
Knowledge Base
(CV + projects + experience + documents)
```

Core flow:

1. User asks a question
2. System retrieves relevant knowledge
3. Retrieved context is injected into prompt
4. LLM generates grounded response

---

# Knowledge Preparation Strategy

The knowledge base should not be a single giant file.

Instead, separate data into structured and narrative formats.

---

# Knowledge Layer Structure

```text
knowledge/
│
├── profile/
│   └── profile.yaml
│
├── experience/
│   ├── company_a.json
│   ├── company_b.json
│   └── company_c.json
│
├── projects/
│   ├── ai_assistant.md
│   ├── ecommerce_platform.md
│   └── recommendation_engine.md
│
├── snippets/
│   ├── engineering_philosophy.md
│   ├── leadership.md
│   ├── architecture.md
│   └── debugging.md
│
├── faq/
│   └── faq.json
│
├── raw/
│   ├── cv.pdf
│   ├── portfolio.pdf
│   └── certificates/
│
└── processed/
    ├── chunks.json
    ├── embeddings.json
    └── metadata.json
```

---

# Why Different File Formats Are Used

## YAML (`profile.yaml`)

Used for stable configuration-like data.

Example:

```yaml
name: Ari
title: Software Engineer
years_of_experience: 6
specializations:
  - Backend Engineering
  - AI Systems
```

Best for:

- Small structured data
- Human readability
- Nested configuration

---

## JSON (`experience/*.json`)

Used for structured machine-readable records.

Example:

```json
{
  "company": "Acme",
  "role": "Backend Engineer",
  "technologies": ["Go", "Kafka"],
  "achievements": ["Reduced latency by 40%"]
}
```

Best for:

- Schema validation
- Metadata filtering
- Structured querying
- Indexing

---

## Markdown (`projects/*.md`, `snippets/*.md`)

Used for narrative-heavy content.

Example:

```markdown
# AI Portfolio Assistant

## Problem

Recruiters struggled to evaluate technical depth.

## Solution

Built a RAG-based AI assistant...
```

Best for:

- Long-form explanations
- Semantic embeddings
- Architecture discussions
- Engineering stories

---

## PDFs and Raw Files (`raw/`)

Used as source artifacts.

Examples:

- CV PDF
- Certificates
- Portfolio exports

These should be:

1. Parsed
2. Cleaned
3. Chunked
4. Embedded

They should not be directly queried during inference.

---

# Purpose of `/knowledge/processed`

The `/processed` directory stores machine-generated artifacts created during ingestion.

It represents:

```text
Human-authored knowledge
        ↓
AI preprocessing pipeline
        ↓
processed/
```

These files are not edited manually.

---

# Typical Processing Flow

```text
knowledge/projects/project-a.md
            ↓
       ingestion script
            ↓
 chunking + metadata extraction
            ↓
 embedding generation
            ↓
knowledge/processed/
```

---

# Example `chunks.json`

```json
[
  {
    "id": "chunk_001",
    "source": "projects/ai-assistant.md",
    "section": "Challenges",
    "content": "One challenge was reducing hallucinations...",
    "tokens": 120
  }
]
```

Purpose:

- Efficient retrieval
- Smaller semantic search units
- Better prompt construction

---

# Example `embeddings.json`

```json
{
  "chunk_id": "chunk_001",
  "embedding": [0.021, -0.114, 0.887]
}
```

Purpose:

- Semantic similarity search
- Vector retrieval

---

# Example `metadata.json`

```json
{
  "chunk_id": "chunk_001",
  "type": "project",
  "technologies": ["Kafka", "Go"],
  "year": 2024
}
```

Purpose:

- Filtering
- Hybrid search
- Metadata ranking

---

# Recommended Monolithic Repository Structure

```text
ai-portfolio/
│
├── apps/
│   └── web/
│       ├── app/
│       ├── components/
│       ├── features/
│       │   ├── chat/
│       │   ├── portfolio/
│       │   ├── projects/
│       │   └── timeline/
│       ├── hooks/
│       ├── lib/
│       ├── styles/
│       └── public/
│
├── server/
│   ├── api/
│   │   ├── chat/
│   │   ├── retrieval/
│   │   ├── projects/
│   │   └── admin/
│   │
│   ├── rag/
│   │   ├── embeddings/
│   │   ├── retrieval/
│   │   ├── reranking/
│   │   ├── chunking/
│   │   ├── prompts/
│   │   └── pipelines/
│   │
│   ├── services/
│   │   ├── llm/
│   │   ├── vector-db/
│   │   ├── github/
│   │   └── analytics/
│   │
│   ├── db/
│   │   ├── schema/
│   │   ├── migrations/
│   │   └── seed/
│   │
│   ├── workers/
│   │   ├── ingestion/
│   │   ├── indexing/
│   │   └── sync/
│   │
│   └── utils/
│
├── knowledge/
├── scripts/
├── tests/
├── docs/
├── .env
├── package.json
├── turbo.json
├── tsconfig.json
├── docker-compose.yml
└── README.md
```

---

# Recommended Tech Stack

## Frontend

- Next.js
- React
- Tailwind CSS
- shadcn/ui
- Framer Motion

---

## Backend

- Node.js
- TypeScript
- Next.js Route Handlers or FastAPI

---

## Database

### Relational Database

Use for:

- Chat history
- Sessions
- Analytics
- Metadata

Recommended:

- PostgreSQL

---

## Vector Database

Use for:

- Semantic retrieval
- Embedding search

Recommended:

- Qdrant
- Chroma

---

# Recommended RAG Flow

```text
User Question
    ↓
Embedding Query
    ↓
Vector Search
    ↓
Retrieve Relevant Chunks
    ↓
Rerank Chunks
    ↓
Build Prompt
    ↓
LLM Response
```

---

# What To Build Next

After completing the `knowledge/` folder, the next step is building the ingestion and retrieval pipeline.

Do not build the frontend yet.

The next milestone is:

```text
Question → Retrieve Relevant Knowledge → Generate Accurate Answer
```

---

# Step-by-Step Implementation Plan

## Step 1 — Create Document Loaders

Create:

```text
server/rag/loaders/
```

Purpose:

- Read Markdown
- Read JSON
- Read YAML
- Normalize into one internal document shape

---

# Unified Internal Document Shape

```ts
type KnowledgeDocument = {
  id: string;
  type: "project" | "experience" | "faq" | "snippet";
  source: string;
  content: string;
  metadata: Record<string, any>;
};
```

Purpose:

The retrieval system should not care where data came from.

---

## Step 2 — Build Chunking Pipeline

Create:

```text
server/rag/chunking/
```

---

# Recommended Chunking Strategy

## Markdown

Chunk by:

- Headings
- Sections

---

## Experience JSON

Chunk by:

- Responsibility
- Achievement
- Architecture notes

---

## FAQ

Each Q&A pair becomes one chunk.

---

# Recommended Chunk Shape

```ts
type Chunk = {
  id: string;
  documentId: string;
  text: string;
  metadata: {
    type: string;
    source: string;
    tags?: string[];
    technologies?: string[];
  };
};
```

---

## Step 3 — Generate Embeddings

Create:

```text
server/rag/embeddings/
```

Recommended starter embedding model:

- OpenAI `text-embedding-3-small`

Purpose:

Convert chunks into vectors for semantic retrieval.

---

## Step 4 — Add Vector Database ✅ COMPLETE

**Implementation Details:**

- Created custom JSON-based vector store (server/services/vector-db/)
- Built indexing pipeline (server/rag/indexing/vector-indexer.js)
- Created CLI tool for indexing (scripts/index-vectors.js)
- All 24 chunks indexed and stored in knowledge/processed/vector-store/
- Supports cosine similarity search and metadata filtering

**Features:**

- No external dependencies (self-contained)
- Persistent storage to JSON files
- Efficient similarity search (cosine)
- Upsert mode for safe re-indexing
- Production-ready (upgradable to Qdrant if needed)

**Usage:**

```bash
npm run index-vectors              # Index vectors
npm run index-vectors -- --verbose # With details
npm run index-vectors -- --stats   # Show statistics
```

---

## Step 5 — Build Retrieval Layer

Create:

```text
server/rag/retrieval/
```

Flow:

1. Embed user query
2. Search vector DB
3. Retrieve top chunks
4. Return relevant context

---

## Step 6 — Build Prompt Assembly

Create:

```text
server/rag/prompts/
```

Recommended structure:

```text
System Prompt
+
Retrieved Context
+
Conversation History
+
User Question
```

---

# Example System Prompt

```text
You are an AI assistant representing Ari.

Answer ONLY using provided context.
If information is missing, say you do not know.
Do not invent experience or projects.
```

---

## Step 7 — Connect LLM

Create:

```text
server/services/llm/
```

Possible providers:

- OpenAI
- Anthropic
- Local LLMs

---

# First Major Milestone

You should be able to run:

```bash
npm run ask "What backend technologies does Ari use?"
```

and get:

- Relevant retrieved chunks
- Grounded answer
- Minimal hallucination

without building the frontend yet.

---

# Evaluation Phase

Prepare manual evaluation questions.

Examples:

```text
- What databases has Ari used?
- Tell me about Ari's AI projects
- What scaling challenges has Ari handled?
- What programming languages does Ari use?
```

Evaluate:

- Retrieval quality
- Missing information
- Hallucinations
- Irrelevant chunks

---

# Important Architectural Principle

Keep these layers separate:

```text
knowledge/   = human-authored source of truth
processed/   = machine-generated artifacts
vector DB    = searchable retrieval layer
```

Never manually edit embeddings or generated chunks.

---

# Suggested Immediate TODO Checklist

```text
1. Create unified document loader
2. Create chunking pipeline
3. Generate embeddings
4. Store vectors
5. Build retrieval
6. Test retrieval manually
7. Add prompt assembly
8. Connect LLM
9. Build CLI test tool
10. Build frontend chat UI
```

---

# Long-Term Improvements

Potential future enhancements:

## Retrieval Improvements

- Hybrid search
- Metadata filtering
- Reranking
- BM25 support

---

## AI Features

- Recruiter mode
- Technical interviewer mode
- Conversation memory
- Multilingual responses

---

## UX Features

- Streaming responses
- Suggested prompts
- Citations
- Project preview cards
- GitHub integration

---

# Final Recommendation

The quality of this project depends more on:

- structured knowledge
- retrieval quality
- chunking strategy
- prompt grounding

than on the choice of LLM itself.

A smaller, well-grounded system will outperform a larger but poorly-structured one.
