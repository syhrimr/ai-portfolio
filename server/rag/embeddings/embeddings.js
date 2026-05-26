import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");

export async function generateEmbeddings({
  chunksPath,
  outputPath,
  verbose = false,
  mock = false
}) {
  try {
    if (verbose) {
      console.log(`📖 Reading chunks from: ${chunksPath}`);
    }

    const chunksData = await readFile(chunksPath, "utf-8");
    const chunks = JSON.parse(chunksData);

    if (!Array.isArray(chunks) || chunks.length === 0) {
      throw new Error("No chunks found or chunks is not an array");
    }

    if (verbose) {
      console.log(`✅ Loaded ${chunks.length} chunks`);
    }

    let provider;
    if (mock) {
      provider = await import("./mock-provider.js");
      if (verbose) {
        console.log(`⚠️  Using mock provider (no API calls)`);
      }
    } else {
      provider = await import("./provider.js");
    }

    if (verbose) {
      console.log(`🔧 Using model: ${provider.getModelInfo().model}`);
    }

    const texts = chunks.map((chunk) => chunk.text);

    if (verbose) {
      console.log(`\n🚀 Starting embedding generation...`);
    }

    const embeddings = await provider.embedTexts(texts);

    if (verbose) {
      console.log(`✅ Generated ${embeddings.length} embeddings`);
    }

    const embeddingsData = chunks.map((chunk, index) => ({
      id: chunk.id,
      documentId: chunk.documentId,
      embedding: embeddings[index]
    }));

    const outputDir = path.dirname(outputPath);
    await mkdir(outputDir, { recursive: true });
    await writeFile(
      outputPath,
      JSON.stringify(embeddingsData, null, 2),
      "utf-8"
    );

    if (verbose) {
      console.log(`💾 Embeddings saved to: ${outputPath}\n`);
    }

    return {
      chunkCount: chunks.length,
      embeddingCount: embeddings.length,
      outputPath,
      modelInfo: provider.getModelInfo()
    };
  } catch (error) {
    if (error.message.includes("OPENAI_API_KEY")) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    throw error;
  }
}

export async function generateDefaultEmbeddings(verbose = false, mock = false) {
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
    "embeddings.json"
  );
  return generateEmbeddings({ chunksPath, outputPath, verbose, mock });
}

export async function embedTexts(texts, options = {}) {
  try {
    const { mock = false, verbose = false } = options;

    let provider;
    if (mock) {
      provider = await import("./mock-provider.js");
      if (verbose) {
        console.log(`⚠️  Using mock provider (no API calls)`);
      }
    } else {
      provider = await import("./provider.js");
    }

    if (verbose) {
      console.log(`🔧 Using model: ${provider.getModelInfo().model}`);
    }

    const embeddings = await provider.embedTexts(texts);

    if (verbose) {
      console.log(`✅ Generated ${embeddings.length} embeddings`);
    }

    return embeddings;
  } catch (error) {
    if (error.message.includes("OPENAI_API_KEY")) {
      throw new Error("OPENAI_API_KEY environment variable is not set");
    }
    throw error;
  }
}
