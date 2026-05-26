#!/usr/bin/env node

import { generateDefaultEmbeddings } from "../server/rag/embeddings/embeddings.js";

async function main() {
  const useMock = process.argv.includes("--mock");

  try {
    console.log("🔍 Starting embedding generation...\n");
    const result = await generateDefaultEmbeddings(true, useMock);
    console.log(`✨ Embedding generation completed!`);
    console.log(`   Model: ${result.modelInfo.model}`);
    console.log(`   Chunks: ${result.chunkCount}`);
    console.log(`   Embeddings: ${result.embeddingCount}`);
  } catch (error) {
    console.error(`\n❌ Error during embedding generation:`);
    console.error(`   ${error.message}`);
    process.exit(1);
  }
}

main();
