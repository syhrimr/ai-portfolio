/**
 * Prompt Assembler
 * Combines system prompt, context, conversation history, and user question
 * into a final prompt for the LLM
 */

import { getSystemPrompt } from "./system-prompts.js";
import { buildContext, filterChunks } from "./context-builder.js";

class PromptAssembler {
  constructor(config = {}) {
    this.config = {
      mode: config.mode || "default",
      maxContextChunks: config.maxContextChunks || 10,
      maxContextLength: config.maxContextLength || 4000,
      includeMetadata: config.includeMetadata !== false,
      includeRelevanceScores: config.includeRelevanceScores || false,
      verbose: config.verbose || false,
      ...config
    };
  }

  /**
   * Assemble a prompt from components
   * @param {Object} params - Prompt parameters
   * @returns {Object} Assembled prompt object
   */
  assemble(params = {}) {
    const {
      systemPrompt,
      mode,
      question,
      context,
      chunks,
      conversationHistory = [],
      additionalInstructions = ""
    } = params;

    if (!question) {
      throw new Error("Question is required for prompt assembly");
    }

    // Determine system prompt
    const finalMode = mode || this.config.mode;
    const finalSystemPrompt = systemPrompt || getSystemPrompt(finalMode);

    // Build context if chunks provided
    let finalContext = context;
    if (chunks && !context) {
      const filtered = filterChunks(chunks, {
        minRelevance: this.config.minRelevance
      }).slice(0, this.config.maxContextChunks);

      finalContext = buildContext(filtered, {
        includeMetadata: this.config.includeMetadata,
        includeRelevanceScores: this.config.includeRelevanceScores,
        maxContextLength: this.config.maxContextLength
      });
    }

    // Build conversation history string
    let historyString = "";
    if (conversationHistory.length > 0) {
      historyString = conversationHistory
        .map(
          (msg) =>
            `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`
        )
        .join("\n\n");
    }

    // Assemble full prompt
    const messages = this._buildMessages(
      finalSystemPrompt,
      finalContext,
      historyString,
      question,
      additionalInstructions
    );

    return {
      mode: finalMode,
      messages,
      systemPrompt: finalSystemPrompt,
      context: finalContext,
      question,
      metadata: {
        contextLength: finalContext ? finalContext.length : 0,
        historyLength: conversationHistory.length,
        tokensEstimate: this._estimateTokens(messages)
      }
    };
  }

  /**
   * Build message array for LLM (OpenAI format)
   * @private
   */
  _buildMessages(
    systemPrompt,
    context,
    history,
    question,
    additionalInstructions
  ) {
    const messages = [];

    // System message
    let systemContent = systemPrompt;
    if (context) {
      systemContent += `\n\n## CONTEXT\n\nHere is relevant information about Ari:\n\n${context}`;
    }
    if (additionalInstructions) {
      systemContent += `\n\n## ADDITIONAL INSTRUCTIONS\n\n${additionalInstructions}`;
    }

    messages.push({
      role: "system",
      content: systemContent
    });

    // Conversation history
    if (history) {
      const historyLines = history.split("\n\n");
      for (const line of historyLines) {
        if (line.startsWith("User:")) {
          messages.push({
            role: "user",
            content: line.replace("User: ", "").trim()
          });
        } else if (line.startsWith("Assistant:")) {
          messages.push({
            role: "assistant",
            content: line.replace("Assistant: ", "").trim()
          });
        }
      }
    }

    // Current user question
    messages.push({
      role: "user",
      content: question
    });

    return messages;
  }

  /**
   * Estimate token count (rough approximation)
   * @private
   */
  _estimateTokens(messages) {
    let totalChars = 0;
    for (const msg of messages) {
      totalChars += msg.content.length;
    }
    return Math.ceil(totalChars / 4);
  }

  /**
   * Get prompt statistics
   */
  getStats(assembled) {
    return {
      mode: assembled.mode,
      messageCount: assembled.messages.length,
      systemMessageLength: assembled.messages[0].content.length,
      userMessageCount: assembled.messages.filter((m) => m.role === "user")
        .length,
      assistantMessageCount: assembled.messages.filter(
        (m) => m.role === "assistant"
      ).length,
      totalLength: assembled.messages.reduce(
        (sum, m) => sum + m.content.length,
        0
      ),
      estimatedTokens: assembled.metadata.tokensEstimate
    };
  }

  /**
   * Format assembled prompt for display/debugging
   */
  format(assembled, includeMessages = false) {
    const lines = [];

    lines.push(`Mode: ${assembled.mode}`);
    lines.push(`Question: ${assembled.question}`);
    lines.push(
      `Context: ${assembled.metadata.contextLength} characters from ${this.config.maxContextChunks} chunks`
    );
    lines.push(`Estimated tokens: ${assembled.metadata.tokensEstimate}`);

    if (includeMessages) {
      lines.push("\n--- FULL PROMPT ---\n");
      for (let i = 0; i < assembled.messages.length; i++) {
        const msg = assembled.messages[i];
        lines.push(`[Message ${i + 1}] ${msg.role.toUpperCase()}`);
        lines.push(msg.content);
        lines.push("");
      }
    }

    return lines.join("\n");
  }
}

export { PromptAssembler };
