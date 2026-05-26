# AGENTS.md

## Project Overview

This repository contains a monolithic AI-powered personal portfolio and chatbot system.

The application allows users (recruiters, engineers, collaborators, or visitors) to ask natural language questions about the owner's:

- CV
- Work experience
- Technical skills
- Projects
- Architecture decisions
- Engineering philosophy
- Career history
- Portfolio

The system uses Retrieval-Augmented Generation (RAG) to retrieve relevant knowledge from a structured knowledge base before generating responses.

---

# Core Architecture

```text
Frontend UI
    ↓
Backend API
    ↓
RAG Retrieval Pipeline
    ↓
LLM Provider
    ↓
Knowledge Base
```

---

# Repository Structure

```text
ai-portfolio/
│
├── apps/
│   └── web/
│
├── server/
│   ├── api/
│   ├── rag/
│   ├── services/
│   ├── db/
│   ├── workers/
│   └── utils/
│
├── knowledge/
├── scripts/
├── tests/
├── docs/
└── README.md
```

---

# Engineering Principles

## 1. Retrieval First

The system must prioritize retrieval quality over model complexity.

Good retrieval quality is more important than:

- larger models
- agents
- autonomous workflows
- complex prompting

Always optimize:

- chunk quality
- metadata quality
- retrieval precision
- grounding

before adding advanced AI features.

---

## 2. Knowledge Is The Source Of Truth

The `/knowledge` directory is the authoritative source for all AI responses.

Never hardcode personal facts directly into prompts or frontend components.

All personal information should originate from:

```text
knowledge/
```

---

## 3. Separate Human Data From Machine Data

Maintain clear separation:

```text
knowledge/            → human-authored source files
knowledge/processed/  → machine-generated artifacts
vector database       → searchable retrieval layer
```

Never manually edit generated embeddings or chunks.

---

## 4. Avoid Hallucinations

The assistant must never invent:

- work experience
- technologies
- companies
- achievements
- certifications
- projects

If information is unavailable, the assistant should explicitly state that it does not know.

---

# Knowledge Base Standards

## Supported Formats

### YAML

Used for stable profile/configuration data.

Example:

```yaml
name: Ari
title: Software Engineer
```

---

### JSON

Used for structured records.

Examples:

- experience
- FAQ
- metadata

---

### Markdown

Used for narrative-heavy content.

Examples:

- project descriptions
- architecture notes
- engineering philosophy
- technical writeups

---

### Raw Files

Examples:

- PDFs
- certificates
- portfolio exports

These files must be processed before retrieval.

---

# Knowledge Processing Pipeline

```text
Raw Knowledge Files
        ↓
Document Loaders
        ↓
Normalization
        ↓
Chunking
        ↓
Embedding Generation
        ↓
Vector Database
```

---

# Internal Document Model

All loaders should normalize data into a unified document structure.

```ts
export type KnowledgeDocument = {
  id: string
  type: "project" | "experience" | "faq" | "snippet"
  source: string
  content: string
  metadata: Record<string, any>
}
```

The retrieval system must not depend on original file formats.

---

# Chunking Standards

Chunking quality strongly affects retrieval quality.

## Markdown

Chunk by:

- heading
- section
- semantic boundary

---

## Experience JSON

Chunk by:

- responsibility
- achievement
- architecture note
- impact metric

---

## FAQ

Each question-answer pair becomes one chunk.

---

# Chunk Model

```ts
export type Chunk = {
  id: string
  documentId: string
  text: string
  metadata: {
    type: string
    source: string
    technologies?: string[]
    tags?: string[]
  }
}
```

---

# Retrieval Standards

The retrieval layer should:

1. Embed user query
2. Search vector database
3. Retrieve relevant chunks
4. Optionally rerank chunks
5. Build grounded prompt
6. Generate response

---

# Prompting Rules

System prompts must:

- enforce grounding
- discourage hallucinations
- constrain unsupported claims
- maintain professional tone

Example:

```text
You are an AI assistant representing Ari.

Answer ONLY using provided context.
If information is unavailable, say you do not know.
Do not invent projects, experience, or achievements.
```

---

# Frontend Principles

The frontend should:

- feel conversational
- prioritize readability
- stream responses
- support markdown rendering
- support citations
- highlight projects visually

Avoid excessive animation or distracting UI.

The chatbot should feel:

- professional
- technical
- trustworthy
- recruiter-friendly

---

# Backend Principles

Backend responsibilities:

- retrieval
- prompt assembly
- LLM orchestration
- indexing
- ingestion
- analytics

Avoid coupling:

- frontend rendering
- retrieval logic
- prompt logic
- vector storage

Each concern should remain modular.

---

# Recommended Technology Stack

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
- Next.js Route Handlers

---

## Database

### Relational

- PostgreSQL

### Vector Database

- Qdrant
- Chroma

---

## AI Providers

Possible providers:

- OpenAI
- Anthropic
- local LLMs

---

# Scripts Standards

The repository should contain reusable scripts for:

- ingestion
- embedding generation
- indexing
- synchronization
- rebuilding vector collections

Example:

```bash
npm run ingest
npm run embed
npm run reindex
```

---

# Testing Priorities

Testing should prioritize:

## Retrieval Quality

Validate:

- relevant chunk retrieval
- irrelevant chunk suppression
- metadata filtering
- reranking quality

---

## Hallucination Prevention

Ensure unsupported claims are rejected.

---

## Prompt Stability

Verify prompts remain deterministic and grounded.

---

# Evaluation Questions

Maintain a growing evaluation set.

Examples:

```text
- What backend technologies does Ari use?
- Tell me about Ari's AI projects
- What scaling challenges has Ari solved?
- Has Ari worked with distributed systems?
- What databases has Ari used?
```

These questions should be used repeatedly after retrieval or prompting changes.

---

# Performance Principles

Optimize for:

- retrieval accuracy
- response grounding
- maintainability
- developer clarity

Avoid premature optimization.

Do not add:

- multi-agent systems
- autonomous workflows
- excessive orchestration

until the core RAG pipeline is stable.

---

# Security Principles

Never expose:

- private credentials
- raw secrets
- API keys
- sensitive internal documents

Sensitive knowledge should be excluded from ingestion.

---

# Long-Term Enhancements

Potential future features:

- recruiter mode
- technical interviewer mode
- GitHub auto-ingestion
- multilingual responses
- conversation memory
- hybrid search
- reranking pipelines
- analytics dashboard
- project preview cards

These should only be added after retrieval quality is validated.

---

# Development Order

Recommended implementation order:

```text
1. Build knowledge base
2. Build loaders
3. Build chunking pipeline
4. Generate embeddings
5. Add vector database
6. Build retrieval
7. Connect LLM
8. Evaluate retrieval quality
9. Build API layer
10. Build frontend UI
11. Improve UX and AI quality
```

---

# Final Principle

A smaller but highly grounded RAG system is better than a larger but poorly structured AI application.

The most important parts of this project are:

- knowledge quality
- retrieval quality
- chunking strategy
- metadata quality
- grounding discipline

not model size.

