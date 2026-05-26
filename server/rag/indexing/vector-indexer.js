import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { getVectorStore } from "../../services/vector-db/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");

async function loadChunks(chunksPath) {
  try {
    const data = await readFile(chunksPath, "utf-8");
    const chunks = JSON.parse(data);

    if (!Array.isArray(chunks)) {
      throw new Error("Chunks file must contain an array");
    }

    return chunks;
  } catch (error) {
    throw new Error(`Failed to load chunks: ${error.message}`);
  }
}

async function loadEmbeddings(embeddingsPath) {
  try {
    const data = await readFile(embeddingsPath, "utf-8");
    const embeddings = JSON.parse(data);

    if (!Array.isArray(embeddings)) {
      throw new Error("Embeddings file must contain an array");
    }

    return embeddings;
  } catch (error) {
    throw new Error(`Failed to load embeddings: ${error.message}`);
  }
}

function mergeChunksWithEmbeddings(chunks, embeddings) {
  const embeddingMap = new Map(embeddings.map((e) => [e.id, e.embedding]));

  return chunks
    .map((chunk) => {
      const embedding = embeddingMap.get(chunk.id);

      if (!embedding) {
        console.warn(`⚠️  No embedding found for chunk: ${chunk.id}`);
        return null;
      }

      return {
        id: chunk.id,
        text: chunk.text,
        embedding,
        metadata: chunk.metadata || {
          type: chunk.metadata?.type || "unknown",
          source: chunk.metadata?.source || "unknown"
        }
      };
    })
    .filter(Boolean);
}

async function indexVectors(options = {}) {
  const {
    chunksPath = path.join(ROOT_DIR, "knowledge", "processed", "chunks.json"),
    embeddingsPath = path.join(
      ROOT_DIR,
      "knowledge",
      "processed",
      "embeddings.json"
    ),
    vectorStoreConfig = {},
    mode = "upsert", // 'add' or 'upsert'
    verbose = false
  } = options;

  try {
    if (verbose) {
      console.log("\n📚 Starting vector database indexing...\n");
    }

    if (verbose) {
      console.log(`📖 Loading chunks from: ${chunksPath}`);
    }

    const chunks = await loadChunks(chunksPath);

    if (verbose) {
      console.log(`✅ Loaded ${chunks.length} chunks`);
    }

    if (verbose) {
      console.log(`📖 Loading embeddings from: ${embeddingsPath}`);
    }

    const embeddings = await loadEmbeddings(embeddingsPath);

    if (verbose) {
      console.log(`✅ Loaded ${embeddings.length} embeddings`);
    }

    if (verbose) {
      console.log(`🔗 Merging chunks with embeddings...`);
    }

    const items = mergeChunksWithEmbeddings(chunks, embeddings);

    if (verbose) {
      console.log(`✅ Prepared ${items.length} items for indexing`);
    }

    if (verbose) {
      console.log(`\n🔧 Initializing vector store...`);
    }

    const vectorStore = await getVectorStore(vectorStoreConfig);

    if (verbose) {
      console.log(`\n🚀 Indexing ${items.length} items...`);
    }

    let indexedCount;
    if (mode === "add") {
      indexedCount = await vectorStore.add(items);
    } else {
      indexedCount = await vectorStore.upsert(items);
    }

    if (verbose) {
      const info = await vectorStore.getCollectionInfo();
      console.log(`\n✅ Indexing complete!`);
      console.log(`📊 Collection info:`, info);
    }

    return {
      success: true,
      itemsIndexed: indexedCount,
      chunkCount: chunks.length,
      embeddingCount: embeddings.length
    };
  } catch (error) {
    console.error("❌ Indexing failed:", error.message);
    throw error;
  }
}

async function indexVectorsDefault(verbose = false) {
  return indexVectors({ verbose, mode: "upsert" });
}

export {
  indexVectors,
  indexVectorsDefault,
  loadChunks,
  loadEmbeddings,
  mergeChunksWithEmbeddings
};
