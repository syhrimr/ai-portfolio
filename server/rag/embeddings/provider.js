import { OpenAI } from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const MODEL = "text-embedding-3-small";
const BATCH_SIZE = 10;

export async function embedText(text) {
  const response = await client.embeddings.create({
    model: MODEL,
    input: text,
    encoding_format: "float"
  });

  if (!response.data || response.data.length === 0) {
    throw new Error("No embeddings returned from OpenAI API");
  }

  return response.data[0].embedding;
}

export async function embedTexts(texts) {
  if (!Array.isArray(texts) || texts.length === 0) {
    return [];
  }

  const embeddings = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const response = await client.embeddings.create({
      model: MODEL,
      input: batch,
      encoding_format: "float"
    });

    if (!response.data) {
      throw new Error("No embeddings returned from OpenAI API");
    }

    embeddings.push(...response.data.map((e) => e.embedding));
  }

  return embeddings;
}

export function getModelInfo() {
  return {
    model: MODEL,
    batchSize: BATCH_SIZE
  };
}
