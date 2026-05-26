# Step 3: Embeddings Generation

This step generates vector embeddings for all chunks in the knowledge base, enabling semantic retrieval.

## Files Created

- `server/rag/embeddings/provider.js` - OpenAI embedding provider
- `server/rag/embeddings/mock-provider.js` - Mock provider for testing without API calls
- `server/rag/embeddings/embeddings.js` - Embedding generation pipeline
- `scripts/embed.js` - CLI script to trigger embedding generation
- `.env.example` - Template for environment variables
- `.gitignore` - Git ignore patterns

## Usage

### Setup (One-time)

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Add your OpenAI API key to `.env`:

```
OPENAI_API_KEY=sk-...your-api-key...
```

### Generate Embeddings (Production)

With a valid OpenAI API key set in `.env`:

```bash
npm run embed
```

This will:

1. Read all chunks from `knowledge/processed/chunks.json`
2. Call OpenAI's `text-embedding-3-small` API
3. Save embeddings to `knowledge/processed/embeddings.json`

### Generate Embeddings (Testing/Development)

For testing without API calls, use the mock provider:

```bash
npm run embed -- --mock
```

This generates random embeddings with the same structure (1536-dimensional vectors).

## Configuration

### Embedding Model

- **Model**: `text-embedding-3-small`
- **Dimension**: 1536
- **Batch Size**: 10 chunks per API call
- **Cost**: Efficient for development and production

### Output Format

The embeddings file (`knowledge/processed/embeddings.json`) contains:

```json
[
  {
    "id": "chunk_id_001",
    "documentId": "path/to/source",
    "embedding": [0.123, -0.456, ..., 0.789]  // 1536-dimensional vector
  },
  ...
]
```

## Error Handling

- **Missing API Key**: If `OPENAI_API_KEY` is not set, the script will error with a clear message
- **API Quota Exceeded**: Check your OpenAI billing and plan at https://platform.openai.com/account/billing/overview
- **Chunk Reading Errors**: Verify `knowledge/processed/chunks.json` exists and is valid JSON

## Next Steps

After generating embeddings:

1. Store embeddings in a vector database (Chroma or Qdrant)
2. Build the retrieval layer to search vectors semantically
3. Connect to the LLM for grounded responses

## Testing

Verify embeddings were generated:

```bash
# Check embedding file exists
ls -lh knowledge/processed/embeddings.json

# Count embeddings
jq 'length' knowledge/processed/embeddings.json

# Inspect structure
jq '.[0]' knowledge/processed/embeddings.json
```
