import { after, test } from "node:test";
import assert from "assert";
import { rm, readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { loadKnowledgeDocuments } from "../../../server/rag/chunking/loaders.js";
import { buildChunks } from "../../../server/rag/chunking/pipeline.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEMP_CHUNKS_PATH = path.join(__dirname, "../../temp-chunks.json");

const cleanup = async () => {
  try {
    await rm(TEMP_CHUNKS_PATH, { force: true });
  } catch {
    // ignore
  }
};

after(async () => {
  await cleanup();
});

test("loadKnowledgeDocuments returns valid documents", async () => {
  const documents = await loadKnowledgeDocuments();
  assert.ok(Array.isArray(documents), "documents should be an array");
  assert.ok(
    documents.length >= 2,
    "should load at least two documents from knowledge base"
  );

  for (const doc of documents) {
    assert.ok(
      typeof doc.id === "string" && doc.id.length > 0,
      "document id should exist"
    );
    assert.ok(
      typeof doc.type === "string" && doc.type.length > 0,
      "document type should exist"
    );
    assert.ok(
      typeof doc.source === "string" && doc.source.length > 0,
      "document source should exist"
    );
    assert.ok(
      typeof doc.content === "string",
      "document content should be a string"
    );
    assert.ok(
      doc.metadata && typeof doc.metadata === "object",
      "document metadata should be present"
    );
  }
});

test("buildChunks generates a chunk file and returns valid counts", async () => {
  await cleanup();
  const result = await buildChunks({ outputPath: TEMP_CHUNKS_PATH });

  assert.ok(result.documentCount >= 2, "documentCount should be at least two");
  assert.ok(result.chunkCount >= 1, "chunkCount should be at least one");
  assert.strictEqual(result.outputPath, TEMP_CHUNKS_PATH);

  const raw = await readFile(TEMP_CHUNKS_PATH, "utf8");
  const chunks = JSON.parse(raw);
  assert.ok(Array.isArray(chunks), "chunks file should contain an array");
  assert.strictEqual(
    chunks.length,
    result.chunkCount,
    "output chunk count should match result chunkCount"
  );

  const ids = new Set(chunks.map((chunk) => chunk.id));
  assert.strictEqual(ids.size, chunks.length, "chunk ids should be unique");
});
