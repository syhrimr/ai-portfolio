#!/usr/bin/env node

import { getRetriever } from "../server/rag/retrieval/index.js";

const args = process.argv.slice(2);
const help = args.includes("--help") || args.includes("-h");

if (help) {
  console.log(`
Usage: npm run retrieve [query] [options]

Arguments:
  query                   Query to search (required unless using --help)

Options:
  --help, -h             Show this help message
  --verbose, -v          Show verbose output
  --topk N               Return top N results (default: 5)
  --mock                 Use mock embeddings (no API calls)

Examples:
  npm run retrieve "What backends does Ari use?"
  npm run retrieve "Tell me about AI projects" --verbose
  npm run retrieve "Database experience" --topk 3 --mock
  `);
  process.exit(0);
}

// Extract query from arguments
const queryMatch = args.find((arg) => !arg.startsWith("--"));
if (!queryMatch) {
  console.error("❌ Error: Query is required");
  console.error('Usage: npm run retrieve "your query"');
  console.error("Use --help for more information");
  process.exit(1);
}

const query = queryMatch;
const verbose = args.includes("--verbose") || args.includes("-v");
const mockArg = args.find((arg, i) => arg === "--topk" && args[i + 1]);
const topK = mockArg ? parseInt(args[args.indexOf(mockArg) + 1]) : 5;
const useMock = args.includes("--mock");

(async () => {
  try {
    if (verbose) {
      console.log("\n📚 Initializing retriever...\n");
    }

    const retriever = await getRetriever({
      topK,
      verbose,
      useMockEmbeddings: useMock
    });

    if (verbose) {
      console.log("\n");
    }

    const result = await retriever.retrieveWithContext(query, topK);

    if (verbose) {
      console.log("\n");
    }

    console.log("═══════════════════════════════════════════════════════");
    console.log("🔍 RETRIEVAL RESULTS");
    console.log("═══════════════════════════════════════════════════════\n");

    console.log(`Query: "${query}"\n`);

    console.log(`Found ${result.resultCount} results:\n`);

    result.results.forEach((item, index) => {
      const relevance = (item.distance * 100).toFixed(1);
      console.log(`${index + 1}. [${relevance}% relevant]`);
      console.log(`   Source: ${item.metadata?.source || "unknown"}`);
      console.log(`   Type: ${item.metadata?.type || "unknown"}`);
      console.log(`   Text: ${item.text.substring(0, 100)}...`);
      console.log("");
    });

    console.log("═══════════════════════════════════════════════════════\n");

    console.log("✅ Retrieval completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    if (error.message.includes("OPENAI_API_KEY")) {
      console.error("Tip: Use --mock flag to test without API keys");
    }
    process.exit(1);
  }
})();
