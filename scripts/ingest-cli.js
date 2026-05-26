#!/usr/bin/env node

import path from "path";
import { fileURLToPath } from "url";
import { buildChunks } from "../server/rag/chunking/pipeline.js";
import {
  enrichChunks,
  filterChunks,
  getChunkStats
} from "../server/rag/chunking/metadata-enricher.js";
import { readFile, writeFile } from "fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

// Simple argument parser
function parseArgs(args) {
  const opts = {
    outputPath: path.join(ROOT_DIR, "knowledge", "processed", "chunks.json"),
    filterTypes: [],
    filterTags: [],
    filterTech: [],
    includeMetadata: true,
    format: "json",
    stats: false,
    help: false,
    version: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--version" || arg === "-v") {
      opts.version = true;
    } else if (arg === "--output-path" || arg === "-o") {
      opts.outputPath = args[++i] || opts.outputPath;
    } else if (arg === "--filter-types") {
      opts.filterTypes = (args[++i] || "").split(",").filter(Boolean);
    } else if (arg === "--filter-tags") {
      opts.filterTags = (args[++i] || "").split(",").filter(Boolean);
    } else if (arg === "--filter-tech") {
      opts.filterTech = (args[++i] || "").split(",").filter(Boolean);
    } else if (arg === "--include-metadata") {
      const val = args[++i] || "true";
      opts.includeMetadata = val !== "false" && val !== "0";
    } else if (arg === "--format") {
      opts.format = args[++i] || "json";
    } else if (arg === "--stats") {
      opts.stats = true;
    }
  }

  return opts;
}

function showHelp() {
  console.log(`
AI Portfolio - Ingestion CLI

Usage:
  node scripts/ingest-cli.js [options]

Options:
  -o, --output-path <path>      Output file path (default: knowledge/processed/chunks.json)
  --filter-types <types>        Filter by document types (comma-separated: profile,experience,project,snippet,faq)
  --filter-tags <tags>          Filter by tags (comma-separated)
  --filter-tech <techs>         Filter by tech keywords (comma-separated)
  --include-metadata            Enable/disable metadata enrichment (default: true)
  --format <format>             Output format: json or verbose (default: json)
  --stats                       Show detailed statistics
  -h, --help                    Show this help message
  -v, --version                 Show version

Examples:
  # Basic ingestion with metadata enrichment
  node scripts/ingest-cli.js

  # Filter by document type
  node scripts/ingest-cli.js --filter-types experience,project

  # Filter by technology
  node scripts/ingest-cli.js --filter-tech JavaScript,React

  # Get statistics
  node scripts/ingest-cli.js --stats

  # Disable metadata enrichment
  node scripts/ingest-cli.js --include-metadata false
  `);
}

function showVersion() {
  console.log("AI Portfolio Ingestion CLI v1.0.0");
}

async function loadChunksFromFile(outputPath) {
  try {
    const content = await readFile(outputPath, "utf-8");
    return JSON.parse(content);
  } catch {
    return [];
  }
}

function printStats(chunks) {
  const stats = getChunkStats(chunks);
  console.log("\n📊 Chunk Statistics");
  console.log("==================");
  console.log(`Total chunks: ${stats.total}`);
  console.log(`Total tokens: ${stats.totalTokens}`);

  if (Object.keys(stats.byType).length > 0) {
    console.log("\nBy Type:");
    for (const [type, count] of Object.entries(stats.byType).sort()) {
      console.log(`  ${type}: ${count}`);
    }
  }

  if (Object.keys(stats.byTag).length > 0) {
    console.log("\nBy Tag:");
    for (const [tag, count] of Object.entries(stats.byTag).sort()) {
      console.log(`  ${tag}: ${count}`);
    }
  }

  if (Object.keys(stats.byTech).length > 0) {
    console.log("\nBy Technology:");
    for (const [tech, count] of Object.entries(stats.byTech).sort()) {
      console.log(`  ${tech}: ${count}`);
    }
  }
}

function printVerbose(chunks) {
  console.log("\n📝 Chunks Summary");
  console.log("================\n");
  for (const chunk of chunks) {
    console.log(`ID: ${chunk.id}`);
    console.log(`Type: ${chunk.type} | Tokens: ${chunk.tokens}`);
    if (chunk.metadata.tags) {
      console.log(`Tags: ${chunk.metadata.tags.join(", ")}`);
    }
    if (chunk.metadata.techFilters) {
      console.log(`Tech: ${chunk.metadata.techFilters.join(", ")}`);
    }
    console.log(`Text: ${chunk.text.substring(0, 100)}...`);
    console.log("---");
  }
}

async function run() {
  const args = process.argv.slice(2);
  const opts = parseArgs(args);

  if (opts.help) {
    showHelp();
    process.exit(0);
  }

  if (opts.version) {
    showVersion();
    process.exit(0);
  }

  try {
    console.log("🔄 Building chunks...");
    const result = await buildChunks({ outputPath: opts.outputPath });
    console.log(
      `✅ Generated ${result.chunkCount} chunks from ${result.documentCount} documents`
    );

    // Load generated chunks
    let chunks = await loadChunksFromFile(opts.outputPath);

    // Apply metadata enrichment
    if (opts.includeMetadata) {
      console.log("🏷️  Enriching metadata...");
      chunks = enrichChunks(chunks);
      await writeFile(
        opts.outputPath,
        JSON.stringify(chunks, null, 2),
        "utf-8"
      );
      console.log("✅ Metadata enrichment complete");
    }

    // Apply filters
    if (
      opts.filterTypes.length > 0 ||
      opts.filterTags.length > 0 ||
      opts.filterTech.length > 0
    ) {
      console.log("🔍 Applying filters...");
      const beforeFilter = chunks.length;
      chunks = filterChunks(chunks, {
        types: opts.filterTypes,
        tags: opts.filterTags,
        tech: opts.filterTech
      });
      console.log(`✅ Filtered: ${beforeFilter} → ${chunks.length} chunks`);
    }

    // Show statistics
    if (opts.stats) {
      printStats(chunks);
    }

    // Show output format
    if (opts.format === "verbose") {
      printVerbose(chunks);
    } else {
      console.log(`\n✨ Output written to ${opts.outputPath}`);
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Ingestion failed:", error.message);
    process.exit(1);
  }
}

run();
