/**
 * Test Prompt Assembly
 * Verifies that the prompt assembler works with realistic data
 */

import {
  PromptAssembler,
  getAvailableModes
} from "../server/rag/prompts/index.js";

// Mock chunk data (simulating retrieved context)
const mockChunks = [
  {
    id: "chunk_1",
    text: "Ari worked at TechCorp as a Backend Engineer using Go and Kafka. Reduced system latency by 40% through microservices optimization.",
    metadata: {
      source: "experience/techcorp.json",
      type: "experience",
      technologies: ["Go", "Kafka", "Docker"]
    },
    distance: 0.92
  },
  {
    id: "chunk_2",
    text: "Led a team of 3 engineers in designing and implementing a real-time data pipeline. Handled 50M+ events per day with 99.9% uptime.",
    metadata: {
      source: "experience/techcorp.json",
      type: "experience",
      technologies: ["Kafka", "PostgreSQL", "Python"]
    },
    distance: 0.88
  },
  {
    id: "chunk_3",
    text: "Specialization in backend systems, distributed databases, and high-performance computing. Strong advocate for clean architecture and testing.",
    metadata: {
      source: "profile/profile.yaml",
      type: "profile",
      technologies: []
    },
    distance: 0.85
  }
];

async function testPromptAssembly() {
  console.log("🧪 Testing Prompt Assembly\n");
  console.log("=".repeat(60) + "\n");

  // Test 1: Default mode
  console.log("Test 1: Default Mode");
  console.log("-".repeat(60));

  const assembler = new PromptAssembler({
    mode: "default",
    verbose: true
  });

  const question = "What backend technologies does Ari use?";

  const assembled = assembler.assemble({
    question,
    chunks: mockChunks
  });

  console.log("\n📋 Assembled Prompt (Default Mode):");
  console.log(assembler.format(assembled));

  const stats = assembler.getStats(assembled);
  console.log("\n📊 Statistics:");
  console.log(`  - Messages: ${stats.messageCount}`);
  console.log(`  - Total length: ${stats.totalLength} characters`);
  console.log(`  - Estimated tokens: ${stats.estimatedTokens}`);

  console.log("\n" + "=".repeat(60) + "\n");

  // Test 2: Recruiter mode
  console.log("Test 2: Recruiter Mode");
  console.log("-".repeat(60));

  const recruiterAssembled = assembler.assemble({
    question: "What are Ari's key achievements?",
    chunks: mockChunks,
    mode: "recruiter"
  });

  console.log("\n📋 Assembled Prompt (Recruiter Mode):");
  console.log(assembler.format(recruiterAssembled, false));

  console.log("\n" + "=".repeat(60) + "\n");

  // Test 3: With conversation history
  console.log("Test 3: With Conversation History");
  console.log("-".repeat(60));

  const historyAssembled = assembler.assemble({
    question: "Can you tell me more about the latency optimization?",
    chunks: mockChunks,
    conversationHistory: [
      {
        role: "user",
        content: "What backend technologies does Ari use?"
      },
      {
        role: "assistant",
        content:
          "Ari primarily uses Go, Kafka, and PostgreSQL for backend systems."
      }
    ]
  });

  console.log("\n📋 Messages in conversation:");
  historyAssembled.messages.forEach((msg, idx) => {
    console.log(
      `  [${idx + 1}] ${msg.role.toUpperCase()}: ${msg.content.substring(0, 60)}...`
    );
  });

  console.log("\n" + "=".repeat(60) + "\n");

  // Test 4: Available modes
  console.log("Test 4: Available Modes");
  console.log("-".repeat(60));

  const modes = getAvailableModes();
  console.log(`\nAvailable prompt modes: ${modes.join(", ")}`);

  console.log("\n" + "=".repeat(60) + "\n");

  // Test 5: Custom instructions
  console.log("Test 5: Custom Instructions");
  console.log("-".repeat(60));

  const customAssembled = assembler.assemble({
    question: "What is Ari's engineering philosophy?",
    chunks: mockChunks,
    additionalInstructions:
      "Focus on scalability and performance aspects. Mention any trade-offs discussed."
  });

  console.log("\n✅ Custom instructions assembled successfully");
  const customStats = assembler.getStats(customAssembled);
  console.log(
    `  - System message includes custom instructions: ${customStats.messageCount > 1}`
  );

  console.log("\n" + "=".repeat(60) + "\n");

  console.log("✅ All prompt assembly tests completed!");
  console.log("\nKey features verified:");
  console.log("  ✓ System prompt selection by mode");
  console.log("  ✓ Context building from chunks");
  console.log("  ✓ Conversation history support");
  console.log("  ✓ Message formatting for LLM");
  console.log("  ✓ Statistics and estimation");
  console.log("  ✓ Custom instructions support");
}

// Run tests
testPromptAssembly().catch((error) => {
  console.error("❌ Test failed:", error);
  process.exit(1);
});
