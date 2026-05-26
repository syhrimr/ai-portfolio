# Quick Start Guide

## One-time Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Add OpenAI API key to .env (optional, use --mock for testing)
# Edit .env and add: OPENAI_API_KEY=sk-...
```

## Step 1: Generate Chunks (Knowledge Processing)

```bash
npm run chunk
```

**Output**: `knowledge/processed/chunks.json`

Generates 24 semantic chunks from your knowledge base:
- Profile (1 chunk)
- Experience (10 chunks)
- Projects (4 chunks)
- Snippets (6 chunks)
- FAQ (3 chunks)

## Step 2: Generate Embeddings (Vector Generation)

### Option A: Production (Real Embeddings)
Requires OpenAI API key in `.env`

```bash
npm run embed
```

### Option B: Development (Mock Embeddings)
No API costs, perfect for testing

```bash
npm run embed -- --mock
```

**Output**: `knowledge/processed/embeddings.json`

Converts 24 chunks → 24 vectors (1536-dimensional each)

## Step 3: Run Tests

```bash
npm test
```

## Next Steps

After embeddings are generated, the pipeline is ready for:
1. **Vector Database**: Store embeddings (Chroma/Qdrant)
2. **Retrieval**: Search vectors semantically
3. **LLM Integration**: Generate responses
4. **Frontend**: Chat interface

## Troubleshooting

### "OPENAI_API_KEY is not set"
Use mock mode:
```bash
npm run embed -- --mock
```

### API Quota Exceeded
Check billing at https://platform.openai.com/account/billing/overview

### Tests Failing
Ensure chunks exist:
```bash
ls -la knowledge/processed/chunks.json
```

## File Structure

```
knowledge/processed/
├── chunks.json          ← Run: npm run chunk
└── embeddings.json      ← Run: npm run embed
```

## Verify Output

```bash
# Check chunks
jq 'length' knowledge/processed/chunks.json    # Should be 24

# Check embeddings
jq 'length' knowledge/processed/embeddings.json  # Should be 24
jq '.[0].embedding | length' knowledge/processed/embeddings.json  # Should be 1536
```

---

**For more details**, see:
- `docs/EMBEDDINGS_SETUP.md` - Embeddings guide
- `README.md` - Full project overview
- `plans/blueprint.md` - Architecture & design
