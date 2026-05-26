# Step 6: Prompt Assembly — Implementation Guide

## Overview

The Prompt Assembly layer takes retrieved context and assembles it into a properly structured prompt for LLM consumption.

**Key responsibility:** Transform retrieval results → LLM-ready messages

---

## Architecture

```
Retrieval Results (chunks)
        ↓
Context Builder (format + filter)
        ↓
System Prompt Selection (mode-based)
        ↓
Prompt Assembler (build message array)
        ↓
LLM-Ready Messages
```

---

## Components

### 1. System Prompts (`system-prompts.js`)

Defines different persona-based system prompts:

- **default**: Strict accuracy focus, general purpose
- **recruiter**: Highlights achievements and impact
- **technical**: Deep technical discussions
- **casual**: Friendly, conversational tone

**Usage:**

```javascript
import { getSystemPrompt, getAvailableModes } from "../rag/prompts/index.js";

const prompt = getSystemPrompt("recruiter");
const modes = getAvailableModes(); // ["default", "recruiter", "technical", "casual"]
```

### 2. Context Builder (`context-builder.js`)

Transforms raw chunks into readable context strings.

**Key functions:**

- `formatChunk()` - Format single chunk with metadata
- `buildContext()` - Build full context string from chunks
- `buildContextWithStats()` - Context + statistics
- `filterChunks()` - Filter by relevance, type, technology

**Usage:**

```javascript
import { buildContext, filterChunks } from "../rag/prompts/index.js";

const filtered = filterChunks(chunks, { minRelevance: 0.8 });
const context = buildContext(filtered, { includeMetadata: true });
```

### 3. Prompt Assembler (`prompt-assembler.js`)

Main orchestrator that combines all components.

**Usage:**

```javascript
import { PromptAssembler } from "../rag/prompts/index.js";

const assembler = new PromptAssembler({
  mode: "default",
  maxContextChunks: 10,
  maxContextLength: 4000
});

const assembled = assembler.assemble({
  question: "What technologies does Ari use?",
  chunks: retrievedChunks,
  conversationHistory: [
    /* ... */
  ],
  additionalInstructions: "Focus on scalability"
});

// assembled.messages → LLM-ready format
```

---

## Message Format

The assembler produces OpenAI-compatible message format:

```typescript
{
  role: "system" | "user" | "assistant",
  content: string
}
```

**Example output:**

```javascript
{
  messages: [
    {
      role: "system",
      content: "You are an AI assistant...\n\n## CONTEXT\n\n[chunks formatted]"
    },
    {
      role: "user",
      content: "What technologies does Ari use?"
    }
  ],
  mode: "default",
  question: "What technologies does Ari use?",
  metadata: {
    contextLength: 2000,
    tokensEstimate: 450
  }
}
```

---

## Features

### 1. Multiple Prompt Modes

Select different personas based on interaction context:

```javascript
// Recruiter mode for job applications
assembler.assemble({
  question: query,
  chunks,
  mode: "recruiter"
});

// Technical mode for engineering discussions
assembler.assemble({
  question: query,
  chunks,
  mode: "technical"
});
```

### 2. Conversation History Support

Maintain multi-turn conversations:

```javascript
assembler.assemble({
  question: "Can you explain more?",
  chunks,
  conversationHistory: [
    { role: "user", content: "What is Ari's background?" },
    { role: "assistant", content: "Ari is a software engineer with..." }
  ]
});
```

### 3. Context Filtering

Filter retrieved chunks before assembly:

```javascript
assembler.assemble({
  question: query,
  chunks
  // Automatically filters:
  // - Take top 10 chunks
  // - Truncate to 4000 chars
});
```

### 4. Custom Instructions

Add per-query instructions:

```javascript
assembler.assemble({
  question: query,
  chunks,
  additionalInstructions: "Focus on recent experience. Be concise."
});
```

### 5. Statistics & Debugging

Get metrics on assembled prompts:

```javascript
const stats = assembler.getStats(assembled);
// {
//   mode: "default",
//   messageCount: 2,
//   totalLength: 1535,
//   estimatedTokens: 384
// }

const formatted = assembler.format(assembled, (includeMessages = true));
```

---

## Full Pipeline Example

See complete end-to-end example:

```bash
node scripts/full-pipeline.js
```

This demonstrates:

1. Initializing retriever
2. Retrieving chunks
3. Assembling prompt
4. Statistics

---

## Configuration

### PromptAssembler Options

```javascript
new PromptAssembler({
  mode: "default", // System prompt mode
  maxContextChunks: 10, // Max chunks to include
  maxContextLength: 4000, // Max context chars
  includeMetadata: true, // Show source, type
  includeRelevanceScores: false, // Show distance scores
  verbose: false // Debug logging
});
```

### Assemble Parameters

```javascript
assembler.assemble({
  question: string, // Required
  chunks: array, // Retrieved chunks
  context: string, // Manual context (optional)
  systemPrompt: string, // Override system prompt
  mode: string, // Override mode
  conversationHistory: array, // Previous messages
  additionalInstructions: string // Extra guidelines
});
```

---

## Integration Points

### With Retriever

```javascript
import { getRetriever } from "../rag/retrieval/index.js";
import { PromptAssembler } from "../rag/prompts/index.js";

const retriever = await getRetriever();
const chunks = await retriever.retrieve(question);

const assembler = new PromptAssembler();
const assembled = assembler.assemble({ question, chunks });

// assembled.messages → Ready for LLM
```

### With LLM Service (Next Step)

```javascript
// After Step 7 is complete:
import { getLLM } from "../services/llm/index.js";

const assembled = assembler.assemble({ question, chunks });
const response = await llm.chat(assembled.messages);
```

---

## Best Practices

### 1. Context Quality Over Quantity

```javascript
// Good: Filter for high-relevance chunks
const filtered = filterChunks(chunks, { minRelevance: 0.85 });
const assembled = assembler.assemble({ question, chunks: filtered });

// Bad: Include all chunks
const assembled = assembler.assemble({ question, chunks });
```

### 2. Mode Selection

```javascript
// Match mode to use case
if (isRecruiterQuery) {
  assembler.assemble({ question, chunks, mode: "recruiter" });
} else if (isTechnicalDiscussion) {
  assembler.assemble({ question, chunks, mode: "technical" });
} else {
  assembler.assemble({ question, chunks, mode: "default" });
}
```

### 3. Conversation Context

```javascript
// For follow-ups, maintain history to avoid repeating retrieval
assembler.assemble({
  question: "Can you elaborate?",
  chunks: previousChunks, // Reuse from first query
  conversationHistory: [
    /* all previous messages */
  ]
});
```

### 4. Token Budgeting

```javascript
// Monitor token usage
const assembled = assembler.assemble({ question, chunks });
const stats = assembler.getStats(assembled);

if (stats.estimatedTokens > 4000) {
  // Reduce context, use fewer chunks
  console.warn("⚠️  Approaching token limit");
}
```

---

## Testing

Run tests:

```bash
# Test prompt assembly
node tests/test-prompt-assembly.js

# Test full pipeline
node scripts/full-pipeline.js
```

---

## What's Next: Step 7

Step 7 will connect this prompt assembly to actual LLM providers (OpenAI, Anthropic, etc.), completing the full pipeline.

The prompt assembly layer is **LLM-agnostic** — same assembled messages work with any provider.

---

## File Structure

```
server/rag/prompts/
├── system-prompts.js       # Prompt templates by mode
├── context-builder.js       # Context formatting utilities
├── prompt-assembler.js      # Main orchestrator
└── index.js                # Exports
```

---

## Debugging

Enable verbose mode:

```javascript
const assembler = new PromptAssembler({ verbose: true });
const assembled = assembler.assemble({ question, chunks });
console.log(assembler.format(assembled, (showMessages = true)));
```

View raw messages:

```javascript
assembled.messages.forEach((msg, idx) => {
  console.log(`\n=== Message ${idx + 1}: ${msg.role.toUpperCase()} ===`);
  console.log(msg.content);
});
```

---

## Summary

✅ **Implemented:**

- 4 system prompt modes (default, recruiter, technical, casual)
- Context builder with filtering and formatting
- Prompt assembler with conversation support
- Statistics and debugging utilities
- Full pipeline example
- Comprehensive tests

✅ **Ready for:**

- Step 7: LLM Integration

---
