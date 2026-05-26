#!/usr/bin/env node

import { indexVectors } from "../server/rag/indexing/vector-indexer.js";

const args = process.argv.slice(2);
const help = args.includes("--help") || args.includes("-h");

if (help) {
  console.log(`
Usage: npm run index-vectors [options]

Options:
  --help, -h          Show this help message
  --verbose, -v       Show verbose output
  --mode add          Use 'add' mode (fails if vectors already exist)
  --mode upsert       Use 'upsert' mode (updates if vectors exist) [default]
  --stats             Show collection stats after indexing

Examples:
  npm run index-vectors
  npm run index-vectors --verbose
  npm run index-vectors --mode add --verbose
  npm run index-vectors --stats
  `);
  process.exit(0);
}

const verbose = args.includes("--verbose") || args.includes("-v");
const stats = args.includes("--stats");
const modeArg = args.find((arg, i) => arg === "--mode" && args[i + 1]);
const mode = modeArg ? args[args.indexOf(modeArg) + 1] : "upsert";

(async () => {
  try {
    const result = await indexVectors({ verbose, mode });

    if (stats) {
      console.log("\n📊 Indexing Statistics:");
      console.log(`   Chunks processed: ${result.chunkCount}`);
      console.log(`   Embeddings loaded: ${result.embeddingCount}`);
      console.log(`   Items indexed: ${result.itemsIndexed}`);
    }

    console.log("\n✅ Vector database indexing completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    process.exit(1);
  }
})();
