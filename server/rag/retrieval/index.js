import { Retriever } from "./retriever.js";

let retriever = null;

async function getRetriever(config = {}) {
  if (!retriever) {
    retriever = new Retriever(config);
    await retriever.initialize();
  }
  return retriever;
}

function resetRetriever() {
  retriever = null;
}

export { getRetriever, resetRetriever, Retriever };
