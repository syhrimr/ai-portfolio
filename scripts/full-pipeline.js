/**
 * Full RAG Pipeline Example
 * Demonstrates: Retrieval → Prompt Assembly → Ready for LLM
 */

import { getRetriever } from "../server/rag/retrieval/index.js";
import { PromptAssembler } from "../server/rag/prompts/index.js";

async function runRAGPipeline(question, options = {}) {
  const {
    mode = "default",
    topK = 5,
    useMockEmbeddings = false,
    verbose = true,
    showFullPrompt = false
  } = options;

  try {
    if (verbose) {
      console.log("\n🚀 Starting RAG Pipeline");
      console.log("=".repeat(70));
      console.log(`Question: "${question}"`);
      console.log(`Mode: ${mode}`);
      console.log(`Retrieved chunks: ${topK}`);
      console.log("=".repeat(70) + "\n");
    }

    // Step 1: Initialize retriever
    if (verbose) console.log("Step 1️⃣  Initializing retriever...");
    const retriever = await getRetriever({
      topK,
      verbose: false,
      useMockEmbeddings
    });
    if (verbose) console.log("✅ Retriever ready\n");

    // Step 2: Retrieve relevant context
    if (verbose) console.log("Step 2️⃣  Retrieving relevant context...");
    const retrievalResult = await retriever.retrieveWithContext(question, topK);

    if (verbose) {
      console.log(`✅ Retrieved ${retrievalResult.resultCount} chunks\n`);

      retrievalResult.results.forEach((result, idx) => {
        console.log(`  [${idx + 1}] ${result.metadata?.source || "unknown"}`);
        console.log(`      Type: ${result.metadata?.type || "unknown"}`);
        if (result.metadata?.technologies?.length) {
          console.log(`      Tech: ${result.metadata.technologies.join(", ")}`);
        }
        console.log(`      Relevance: ${result.distance.toFixed(4)}`);
        console.log(`      Preview: ${result.text.substring(0, 80)}...`);
        console.log();
      });
    }

    // Step 3: Assemble prompt
    if (verbose) console.log("Step 3️⃣  Assembling prompt...");
    const assembler = new PromptAssembler({
      mode,
      maxContextChunks: topK,
      verbose: false
    });

    const assembled = assembler.assemble({
      question,
      chunks: retrievalResult.results
    });
    if (verbose) console.log("✅ Prompt assembled\n");

    // Step 4: Display results
    if (verbose) {
      const stats = assembler.getStats(assembled);
      console.log("Step 4️⃣  Summary Statistics");
      console.log("-".repeat(70));
      console.log(`Total messages: ${stats.messageCount}`);
      console.log(`Total characters: ${stats.totalLength}`);
      console.log(`Estimated tokens: ${stats.estimatedTokens}`);
      console.log(`System message: ${stats.systemMessageLength} characters`);
      console.log();
    }

    if (showFullPrompt) {
      console.log("Full Prompt Messages");
      console.log("=".repeat(70));
      assembled.messages.forEach((msg, idx) => {
        console.log(`\n[Message ${idx + 1}] ${msg.role.toUpperCase()}`);
        console.log("-".repeat(70));
        console.log(msg.content);
      });
      console.log("\n" + "=".repeat(70));
    }

    if (verbose) {
      console.log("✅ Pipeline complete! Ready for LLM inference\n");
    }

    return {
      success: true,
      question,
      mode,
      retrievedChunks: retrievalResult.resultCount,
      assembled,
      context: retrievalResult.context
    };
  } catch (error) {
    console.error("❌ Pipeline failed:", error.message);
    throw error;
  }
}

/**
 * Demo: Run multiple questions through the pipeline
 */
async function demoMultipleQuestions() {
  const questions = [
    "What backend technologies does Ari use?",
    "Tell me about Ari's project experience",
    "What is Ari's engineering philosophy?",
    "What scaling challenges has Ari handled?"
  ];

  console.log("\n📚 Demo: Full RAG Pipeline with Multiple Questions");
  console.log("=".repeat(70));
  console.log("\nNote: Using mock embeddings for demonstration");
  console.log("(In production, these would use real embeddings)\n");

  for (let i = 0; i < questions.length; i++) {
    console.log(`\n🔹 Question ${i + 1}/${questions.length}`);
    console.log("-".repeat(70));

    try {
      const result = await runRAGPipeline(questions[i], {
        mode: "default",
        topK: 5,
        useMockEmbeddings: true,
        verbose: true,
        showFullPrompt: i === 0
      });

      console.log("\n✅ Successfully processed");
    } catch (error) {
      console.log(`\n⚠️  Processing failed: ${error.message}`);
    }
  }

  console.log("\n" + "=".repeat(70));
  console.log("✅ Demo completed!");
}

// Export for use in other modules
export { runRAGPipeline };

// Run demo if executed directly
if (process.argv[1].includes("full-pipeline")) {
  demoMultipleQuestions().catch(console.error);
}
