// Mock provider for testing without API calls
export async function embedText(text) {
  return Array(1536).fill(0).map(() => Math.random());
}

export async function embedTexts(texts) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }
  return texts.map(() => Array(1536).fill(0).map(() => Math.random()));
}

export function getModelInfo() {
  return {
    model: 'text-embedding-3-small (mock)',
    batchSize: 10,
  };
}
