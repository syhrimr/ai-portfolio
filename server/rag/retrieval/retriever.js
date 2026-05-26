import { embedTexts } from "../embeddings/embeddings.js";
import { getVectorStore } from "../../services/vector-db/index.js";

class Retriever {
  constructor(config = {}) {
    this.config = {
      topK: config.topK || 5,
      verbose: config.verbose || false,
      useMockEmbeddings: config.useMockEmbeddings || false,
      ...config
    };
    this.vectorStore = null;
  }

  async initialize() {
    try {
      if (this.config.verbose) {
        console.log("🔍 Initializing retriever...");
      }

      this.vectorStore = await getVectorStore();

      if (this.config.verbose) {
        console.log("✅ Retriever initialized");
      }

      return true;
    } catch (error) {
      console.error("❌ Failed to initialize retriever:", error.message);
      throw error;
    }
  }

  async embedQuery(query) {
    try {
      if (this.config.verbose) {
        console.log(`📝 Embedding query: "${query.substring(0, 50)}..."`);
      }

      let embeddings;

      if (this.config.useMockEmbeddings) {
        // Mock embedding for testing
        embeddings = [new Array(1536).fill(0).map(() => Math.random())];
        if (this.config.verbose) {
          console.log("⚠️  Using mock embeddings (no API calls)");
        }
      } else {
        // Real embedding using OpenAI
        embeddings = await embedTexts([query], {
          mock: false,
          verbose: false
        });
      }

      if (!embeddings || embeddings.length === 0) {
        throw new Error("Failed to generate query embedding");
      }

      const embedding = embeddings[0];

      if (this.config.verbose) {
        console.log(`✅ Query embedded (${embedding.length} dimensions)`);
      }

      return embedding;
    } catch (error) {
      if (error.message.includes("OPENAI_API_KEY")) {
        console.error(
          "❌ OpenAI API key not set. Use --mock flag for testing."
        );
        throw error;
      }
      console.error("❌ Failed to embed query:", error.message);
      throw error;
    }
  }

  async search(queryEmbedding, topK = null) {
    try {
      const k = topK || this.config.topK;

      if (this.config.verbose) {
        console.log(`🔎 Searching vector store (top-${k})...`);
      }

      if (!this.vectorStore) {
        throw new Error("Vector store not initialized");
      }

      const results = await this.vectorStore.query(queryEmbedding, k);

      if (this.config.verbose) {
        console.log(`✅ Found ${results.length} results`);
      }

      return results;
    } catch (error) {
      console.error("❌ Search failed:", error.message);
      throw error;
    }
  }

  async retrieve(query, topK = null) {
    try {
      if (this.config.verbose) {
        console.log("\n📚 Starting retrieval...");
        console.log(`Query: "${query}"\n`);
      }

      // Step 1: Embed query
      const queryEmbedding = await this.embedQuery(query);

      // Step 2: Search vector store
      const results = await this.search(queryEmbedding, topK);

      if (this.config.verbose) {
        console.log(`\n📋 Results:\n`);
      }

      return results;
    } catch (error) {
      console.error("❌ Retrieval failed:", error.message);
      throw error;
    }
  }

  async retrieveWithContext(query, topK = null) {
    try {
      const results = await this.retrieve(query, topK);

      // Build context from results
      const context = results
        .map((result, index) => {
          return (
            `[${index + 1}] ${result.metadata?.source || "unknown"}\n` +
            `Content: ${result.text}\n` +
            `Relevance: ${result.distance.toFixed(4)}`
          );
        })
        .join("\n\n");

      return {
        query,
        results,
        context,
        resultCount: results.length
      };
    } catch (error) {
      console.error("❌ Failed to retrieve with context:", error.message);
      throw error;
    }
  }
}

export { Retriever };
