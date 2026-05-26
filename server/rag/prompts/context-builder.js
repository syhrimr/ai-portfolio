/**
 * Context builder for assembling retrieved chunks into readable context
 */

/**
 * Format a single chunk for inclusion in context
 * @param {Object} chunk - Retrieved chunk
 * @param {number} index - Index in results list
 * @returns {string} Formatted chunk
 */
function formatChunk(chunk, index) {
  const lines = [];

  lines.push(`[Source ${index + 1}] ${chunk.metadata?.source || "unknown"}`);

  if (chunk.metadata?.type) {
    lines.push(`Type: ${chunk.metadata.type}`);
  }

  if (chunk.metadata?.technologies && chunk.metadata.technologies.length > 0) {
    lines.push(`Technologies: ${chunk.metadata.technologies.join(", ")}`);
  }

  lines.push(`\n${chunk.text}`);

  return lines.join("\n");
}

/**
 * Build context string from retrieved chunks
 * @param {Array} chunks - Retrieved chunks from vector store
 * @param {Object} options - Formatting options
 * @returns {string} Formatted context
 */
function buildContext(chunks, options = {}) {
  const {
    includeRelevanceScores = false,
    includeMetadata = true,
    maxContextLength = null,
    separator = "\n---\n"
  } = options;

  if (!chunks || chunks.length === 0) {
    return "[No relevant context found]";
  }

  let contextParts = chunks.map((chunk, index) => {
    let part = "";

    if (includeMetadata) {
      part += formatChunk(chunk, index);
    } else {
      part += chunk.text;
    }

    if (includeRelevanceScores && chunk.distance !== undefined) {
      part += `\n[Relevance score: ${chunk.distance.toFixed(4)}]`;
    }

    return part;
  });

  let context = contextParts.join(separator);

  if (maxContextLength && context.length > maxContextLength) {
    context =
      context.substring(0, maxContextLength) +
      "\n\n[... context truncated ...]";
  }

  return context;
}

/**
 * Build context with summary statistics
 * @param {Array} chunks - Retrieved chunks
 * @returns {Object} Context and metadata
 */
function buildContextWithStats(chunks) {
  const context = buildContext(chunks);

  const stats = {
    chunkCount: chunks.length,
    totalCharacters: context.length,
    sources: [...new Set(chunks.map((c) => c.metadata?.source || "unknown"))],
    types: [...new Set(chunks.map((c) => c.metadata?.type || "unknown"))],
    allTechnologies: [
      ...new Set(chunks.flatMap((c) => c.metadata?.technologies || []))
    ]
  };

  return {
    context,
    stats
  };
}

/**
 * Filter chunks by criteria
 * @param {Array} chunks - Retrieved chunks
 * @param {Object} criteria - Filter criteria
 * @returns {Array} Filtered chunks
 */
function filterChunks(chunks, criteria = {}) {
  let filtered = [...chunks];

  if (criteria.minRelevance !== undefined) {
    filtered = filtered.filter((c) => c.distance >= criteria.minRelevance);
  }

  if (criteria.type) {
    filtered = filtered.filter((c) => c.metadata?.type === criteria.type);
  }

  if (criteria.source) {
    filtered = filtered.filter((c) =>
      c.metadata?.source?.includes(criteria.source)
    );
  }

  if (criteria.technologies && criteria.technologies.length > 0) {
    filtered = filtered.filter((c) => {
      const chunkTechs = c.metadata?.technologies || [];
      return criteria.technologies.some((tech) =>
        chunkTechs.some((ct) => ct.toLowerCase().includes(tech.toLowerCase()))
      );
    });
  }

  return filtered;
}

export { formatChunk, buildContext, buildContextWithStats, filterChunks };
