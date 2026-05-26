import { readFile, writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");

function cosineSimilarity(a, b) {
  if (a.length !== b.length) {
    throw new Error("Vector dimensions must match");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (normA * normB);
}

class VectorStore {
  constructor(config = {}) {
    this.config = {
      persistDir: config.persistDir || path.join(ROOT_DIR, "knowledge", "processed", "vector-store"),
      collectionName: config.collectionName || "knowledge",
      storageFormat: config.storageFormat || "json",
      ...config
    };
    this.collections = new Map();
  }

  async initialize() {
    try {
      await mkdir(this.config.persistDir, { recursive: true });

      const collectionPath = this._getCollectionPath();

      if (existsSync(collectionPath)) {
        const data = await readFile(collectionPath, "utf-8");
        const collection = JSON.parse(data);
        this.collections.set(this.config.collectionName, collection);
        console.log(
          `✅ Vector store initialized: ${this.config.collectionName} (${collection.items.length} items)`
        );
      } else {
        this.collections.set(this.config.collectionName, { items: [] });
        console.log(
          `✅ Vector store initialized (new): ${this.config.collectionName}`
        );
      }

      return true;
    } catch (error) {
      console.error("❌ Failed to initialize vector store:", error.message);
      throw error;
    }
  }

  _getCollectionPath() {
    return path.join(
      this.config.persistDir,
      `${this.config.collectionName}.json`
    );
  }

  async _saveCollection() {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized");
    }

    const collectionPath = this._getCollectionPath();
    await writeFile(
      collectionPath,
      JSON.stringify(collection, null, 2),
      "utf-8"
    );
  }

  async add(items) {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized. Call initialize() first.");
    }

    const existingIds = new Set(collection.items.map((item) => item.id));

    for (const item of items) {
      if (existingIds.has(item.id)) {
        throw new Error(`Item with id '${item.id}' already exists`);
      }
    }

    collection.items.push(...items);
    await this._saveCollection();

    console.log(`✅ Added ${items.length} items to vector store`);
    return items.length;
  }

  async upsert(items) {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized. Call initialize() first.");
    }

    const itemMap = new Map(collection.items.map((item) => [item.id, item]));

    for (const item of items) {
      itemMap.set(item.id, item);
    }

    collection.items = Array.from(itemMap.values());
    await this._saveCollection();

    console.log(`✅ Upserted ${items.length} items to vector store`);
    return items.length;
  }

  async query(embedding, limit = 5, filters = null) {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized. Call initialize() first.");
    }

    let candidates = collection.items;

    if (filters) {
      candidates = candidates.filter((item) => {
        for (const [key, value] of Object.entries(filters)) {
          if (item.metadata && item.metadata[key] === value) {
            return true;
          }
        }
        return false;
      });
    }

    const scores = candidates.map((item) => ({
      ...item,
      distance: cosineSimilarity(embedding, item.embedding)
    }));

    const sorted = scores
      .sort((a, b) => b.distance - a.distance)
      .slice(0, limit);

    return sorted.map((item) => ({
      id: item.id,
      distance: item.distance,
      text: item.text,
      metadata: item.metadata
    }));
  }

  async count() {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized. Call initialize() first.");
    }

    return collection.items.length;
  }

  async delete() {
    const collectionPath = this._getCollectionPath();

    if (existsSync(collectionPath)) {
      await import("fs").then(({ unlink }) =>
        unlink(collectionPath, (err) => {
          if (!err) {
            console.log(`✅ Deleted collection: ${this.config.collectionName}`);
          }
        })
      );
    }

    this.collections.delete(this.config.collectionName);
  }

  async getCollectionInfo() {
    const collection = this.collections.get(this.config.collectionName);
    if (!collection) {
      throw new Error("Collection not initialized. Call initialize() first.");
    }

    return {
      name: this.config.collectionName,
      itemCount: collection.items.length,
      persistDir: this.config.persistDir
    };
  }
}

export { VectorStore };

