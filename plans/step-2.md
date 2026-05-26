# Plan: Step 2 — Build Chunking Pipeline

## Goal

Implement the chunking pipeline that converts prepared knowledge documents into normalized chunks with metadata.

## Tasks

1. Define shared document and chunk types.
2. Build document loaders for:
   - `knowledge/profile/index.yaml`
   - `knowledge/experiences/*.json`
   - `knowledge/projects/*.md`
   - `knowledge/snippets/*.md`
   - `knowledge/faq/index.json`
3. Implement chunkers for:
   - profile data
   - experience JSON
   - markdown content
   - FAQ Q&A pairs
4. Add an ingestion pipeline entrypoint.
5. Emit canonical output to `knowledge/processed/chunks.json`.
6. Add tests verifying:
   - document loading
   - chunk generation
   - chunk metadata and uniqueness

## Notes

- This step is complete once the pipeline can load all current knowledge sources, generate chunks, and pass the test suite.
- Optional improvements such as a small CLI wrapper for ingestion and richer chunk metadata (tags, tech filters, section IDs, etc.) are nice-to-have enhancements and should be addressed after all mandatory tasks are completed.
