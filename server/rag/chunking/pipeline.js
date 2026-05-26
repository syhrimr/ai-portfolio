import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { loadKnowledgeDocuments } from "./loaders.js";
import { chunkDocument } from "./chunkers.js";
import { enrichChunks } from "./metadata-enricher.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");

export async function buildChunks({ outputPath, enrichMetadata = false }) {
  const documents = await loadKnowledgeDocuments();
  const chunks = [];
  for (const document of documents) {
    const documentChunks = chunkDocument(document);
    chunks.push(...documentChunks);
  }

  // Optionally enrich metadata
  const finalChunks = enrichMetadata ? enrichChunks(chunks) : chunks;

  const outputDir = path.dirname(outputPath);
  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, JSON.stringify(finalChunks, null, 2), "utf-8");

  return {
    documentCount: documents.length,
    chunkCount: finalChunks.length,
    outputPath
  };
}

export async function buildDefaultChunks() {
  const outputPath = path.join(
    ROOT_DIR,
    "knowledge",
    "processed",
    "chunks.json"
  );
  return buildChunks({ outputPath });
}
