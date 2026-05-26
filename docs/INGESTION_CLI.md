# Ingestion CLI - Documentation

The AI Portfolio project includes a powerful CLI tool for document chunking and ingestion with advanced metadata enrichment and filtering capabilities.

## Overview

The Ingestion CLI (`scripts/ingest-cli.js`) converts knowledge documents into normalized chunks with enriched metadata including:

- **Tags**: Automatically categorized based on section type and document type
- **Tech Filters**: Extracted technology keywords from content
- **Section IDs**: Unique identifiers for better organization
- **Token Counts**: Estimated token usage for each chunk

## Quick Start

### Basic Ingestion with Metadata Enrichment

```bash
npm run chunk
```

Generates chunks with full metadata enrichment (tags, techFilters, sectionId).

### Without Metadata Enrichment

```bash
npm run chunk:no-meta
```

Generates chunks with original metadata only (faster, lighter output).

### View Statistics

```bash
npm run chunk:stats
```

Shows detailed statistics including chunk counts by type, technology, and tags.

### Show Help

```bash
npm run chunk:help
```

## CLI Options

### `--output-path <path>` or `-o <path>`

Specify custom output file location.

```bash
node scripts/ingest-cli.js -o /custom/path/chunks.json
```

### `--filter-types <types>`

Filter chunks by document type (comma-separated). Valid types:

- `profile` - Profile/resume information
- `experience` - Work experience records
- `project` - Project descriptions
- `snippet` - Code/knowledge snippets
- `faq` - FAQ Q&A pairs

```bash
node scripts/ingest-cli.js --filter-types experience,project
```

### `--filter-tags <tags>`

Filter chunks by assigned tags (comma-separated).

Available tags include: `summary`, `skills`, `contact`, `experience`, `achievement`, `responsibility`, `architecture`, `impact`, `faq`, and document type tags like `type:profile`.

```bash
node scripts/ingest-cli.js --filter-tags impact,skills
```

### `--filter-tech <techs>`

Filter chunks by technology keywords (comma-separated).

Supported technologies include: JavaScript, TypeScript, React, Vue, Python, Java, Node.js, AWS, Docker, PostgreSQL, MongoDB, and many more.

```bash
node scripts/ingest-cli.js --filter-tech JavaScript,React
```

### `--include-metadata true|false`

Enable or disable metadata enrichment (default: `true`).

```bash
node scripts/ingest-cli.js --include-metadata false
```

### `--format <format>`

Output format (default: `json`):

- `json` - Standard JSON output
- `verbose` - Human-readable summary with details

```bash
node scripts/ingest-cli.js --format verbose
```

### `--stats`

Display detailed statistics about chunks.

```bash
node scripts/ingest-cli.js --stats
```

### `--help` or `-h`

Show help message with all available options.

### `--version` or `-v`

Show CLI version.

## Metadata Enrichment

### sectionId

Automatically generated unique identifier for each chunk section:

```
format: {documentType}-{section}-{index}
example: profile-profile-summary-0
```

### tags

Auto-generated tags based on section type and document type:

```json
"tags": ["summary", "type:profile"]
```

### techFilters

Technology keywords extracted from chunk content and metadata:

```json
"techFilters": ["JavaScript", "React", "TypeScript", "Frontend"]
```

## Examples

### Get all experience chunks with technology info

```bash
node scripts/ingest-cli.js --filter-types experience --format verbose
```

### Export only frontend-related chunks

```bash
node scripts/ingest-cli.js --filter-tech "JavaScript,React,Vue,CSS"
```

### Generate statistics for decision-making

```bash
node scripts/ingest-cli.js --stats
```

### Batch process with filtering and custom output

```bash
node scripts/ingest-cli.js \
  --filter-types project,snippet \
  --include-metadata true \
  -o ./exports/curated-chunks.json
```

## Programmatic Usage

You can also use the enrichment functions in your code:

```javascript
import {
  enrichChunks,
  filterChunks,
  getChunkStats
} from "./server/rag/chunking/metadata-enricher.js";
import { buildChunks } from "./server/rag/chunking/pipeline.js";

// Build chunks with metadata enrichment
const result = await buildChunks({
  outputPath: "./chunks.json",
  enrichMetadata: true
});

// Load and filter chunks
const chunks = JSON.parse(fs.readFileSync("./chunks.json"));
const filtered = filterChunks(chunks, {
  types: ["experience", "project"],
  tech: ["JavaScript", "React"]
});

// Get statistics
const stats = getChunkStats(filtered);
console.log(`Found ${stats.total} relevant chunks`);
```

## Architecture

### Core Modules

- **`pipeline.js`** - Main ingestion pipeline with optional metadata enrichment
- **`metadata-enricher.js`** - Metadata extraction and enrichment logic
- **`ingest-cli.js`** - CLI interface with filtering and output options
- **`loaders.js`** - Document loaders for various knowledge formats
- **`chunkers.js`** - Document-to-chunk converters by document type

### Data Flow

```
Documents (YAML, JSON, MD)
  ↓
Loaders (parse & normalize)
  ↓
Chunkers (split by sections)
  ↓
[Metadata Enricher] (optional tags, tech filters, sectionId)
  ↓
Filters (optional filtering)
  ↓
Output (chunks.json)
```

## Performance Notes

- Basic chunking: ~50-100ms for all documents
- With metadata enrichment: ~10-20ms additional
- Tech keyword extraction: O(n\*m) where n=chunk count, m=tech keywords
- Filtering: O(n\*k) where k=filter count

## Testing

Run the test suite to verify ingestion pipeline:

```bash
npm test
```

Tests verify:

- Document loading from all sources
- Chunk generation and counts
- Metadata integrity
- Chunk uniqueness

## Troubleshooting

### Chunks not generating

Check knowledge directory structure:

```
knowledge/
  ├── profile/
  ├── experiences/
  ├── projects/
  ├── snippets/
  ├── faq/
  └── processed/
```

### Empty filters result

Verify filter values match available options:

```bash
node scripts/ingest-cli.js --stats  # See available options
```

### Performance issues

Disable metadata enrichment for faster processing:

```bash
npm run chunk:no-meta
```
