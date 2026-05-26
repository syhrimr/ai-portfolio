import { VectorStore } from "./chroma-client.js";

let vectorStore = null;

async function getVectorStore(config = {}) {
  if (!vectorStore) {
    vectorStore = new VectorStore(config);
    await vectorStore.initialize();
  }
  return vectorStore;
}

function resetVectorStore() {
  vectorStore = null;
}

export { getVectorStore, resetVectorStore, VectorStore };
