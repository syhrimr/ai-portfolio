import test from "node:test";
import assert from "node:assert";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { generateEmbeddings } from "../../../server/rag/embeddings/embeddings.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");

test("Embeddings Pipeline", async (t) => {
  await t.test("should generate embeddings with mock provider", async () => {
    const chunksPath = path.join(
      ROOT_DIR,
      "knowledge",
      "processed",
      "chunks.json"
    );
    const outputPath = path.join(
      ROOT_DIR,
      "knowledge",
      "processed",
      "test-embeddings.json"
    );

    const result = await generateEmbeddings({
      chunksPath,
      outputPath,
      verbose: false,
      mock: true
    });

    assert.strictEqual(result.chunkCount, 24, "Should process 24 chunks");
    assert.strictEqual(
      result.embeddingCount,
      24,
      "Should generate 24 embeddings"
    );
    assert.match(result.modelInfo.model, /mock/, "Should use mock model");
  });

  await t.test("should save embeddings with correct structure", async () => {
    const outputPath = path.join(
      ROOT_DIR,
      "knowledge",
      "processed",
      "test-embeddings.json"
    );
    const data = await readFile(outputPath, "utf-8");
    const embeddings = JSON.parse(data);

    assert.strictEqual(Array.isArray(embeddings), true, "Should be an array");
    assert.strictEqual(embeddings.length, 24, "Should have 24 embeddings");

    const firstEmbedding = embeddings[0];
    assert.strictEqual(typeof firstEmbedding.id, "string", "Should have id");
    assert.strictEqual(
      typeof firstEmbedding.documentId,
      "string",
      "Should have documentId"
    );
    assert.strictEqual(
      Array.isArray(firstEmbedding.embedding),
      true,
      "Should have embedding array"
    );
    assert.strictEqual(
      firstEmbedding.embedding.length,
      1536,
      "Embedding should be 1536-dimensional"
    );
  });
});
