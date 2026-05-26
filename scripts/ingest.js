import path from "path";
import { fileURLToPath } from "url";
import { buildChunks } from "../server/rag/chunking/pipeline.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const outputPath = path.join(ROOT_DIR, "knowledge", "processed", "chunks.json");

async function run() {
  try {
    const result = await buildChunks({ outputPath });
    console.log(
      `Chunking complete: ${result.documentCount} documents -> ${result.chunkCount} chunks.`
    );
    console.log(`Output written to ${result.outputPath}`);
  } catch (error) {
    console.error("Ingestion failed:", error);
    process.exit(1);
  }
}

run();
