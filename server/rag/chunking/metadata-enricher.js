// Technology patterns extracted from common knowledge bases and skill listings
const TECH_KEYWORDS = {
  JavaScript: ["javascript", "js", "node", "nodejs"],
  TypeScript: ["typescript", "ts"],
  React: ["react", "jsx", "react.js"],
  Vue: ["vue", "vuejs", "vue.js"],
  Vite: ["vite"],
  "Node.js": ["node.js", "nodejs", "node"],
  Express: ["express", "express.js"],
  CSS: ["css", "scss", "sass", "tailwind", "bootstrap"],
  HTML: ["html", "html5"],
  PostgreSQL: ["postgresql", "postgres", "psql"],
  MongoDB: ["mongodb", "mongo"],
  Redis: ["redis"],
  SQL: ["sql", "mysql"],
  Python: ["python"],
  Java: ["java"],
  Go: ["golang", "go"],
  AWS: ["aws", "amazon"],
  Docker: ["docker"],
  Kubernetes: ["kubernetes", "k8s"],
  Git: ["git", "github"],
  "REST API": ["rest", "api", "http", "endpoint"],
  GraphQL: ["graphql"],
  Testing: ["jest", "vitest", "test", "testing", "mocha"],
  "CI/CD": ["ci/cd", "github actions", "gitlab", "jenkins"],
  Frontend: ["frontend", "ui", "ux"],
  Backend: ["backend", "server", "api"],
  "Full Stack": ["full stack", "fullstack"]
};

function extractTechKeywords(text) {
  if (!text || typeof text !== "string") return [];
  const lowerText = text.toLowerCase();
  const found = new Set();

  for (const [tech, keywords] of Object.entries(TECH_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        found.add(tech);
        break;
      }
    }
  }

  return Array.from(found).sort();
}

function extractSectionTag(sectionLabel) {
  if (!sectionLabel) return [];
  const normalized = sectionLabel.toLowerCase();
  const tags = [];

  if (normalized.includes("skill")) tags.push("skills");
  if (normalized.includes("experience")) tags.push("experience");
  if (normalized.includes("project")) tags.push("project");
  if (normalized.includes("achievement")) tags.push("achievement");
  if (normalized.includes("responsibility")) tags.push("responsibility");
  if (normalized.includes("architecture")) tags.push("architecture");
  if (normalized.includes("contact") || normalized.includes("link"))
    tags.push("contact");
  if (normalized.includes("summary") || normalized.includes("overview"))
    tags.push("summary");
  if (normalized.includes("faq") || normalized.includes("question"))
    tags.push("faq");
  if (normalized.includes("metric") || normalized.includes("impact"))
    tags.push("impact");

  return tags;
}

function generateSectionId(metadata) {
  const docType = metadata.documentType || "unknown";
  const section = metadata.section || "default";
  const index = metadata.index ?? 0;

  return `${docType}-${section}-${index}`
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_\-]/g, "")
    .replace(/_+/g, "_");
}

export function enrichChunkMetadata(chunk) {
  const enhanced = {
    ...chunk,
    metadata: {
      ...chunk.metadata,
      sectionId: generateSectionId(chunk.metadata)
    }
  };

  // Extract tech keywords from text and metadata
  const textTechs = extractTechKeywords(chunk.text);
  const metadataTechs = extractTechKeywords(JSON.stringify(chunk.metadata));
  const allTechs = [...new Set([...textTechs, ...metadataTechs])];

  if (allTechs.length > 0) {
    enhanced.metadata.techFilters = allTechs;
  }

  // Extract section-based tags
  const sectionTags = extractSectionTag(enhanced.metadata.section);

  // Add type-based tags
  const typeTags = [];
  if (chunk.type) {
    typeTags.push(`type:${chunk.type}`);
  }

  // Combine all tags
  const allTags = [...new Set([...sectionTags, ...typeTags])];
  if (allTags.length > 0) {
    enhanced.metadata.tags = allTags;
  }

  return enhanced;
}

export function enrichChunks(chunks) {
  return chunks.map(enrichChunkMetadata);
}

export function filterChunks(chunks, filters = {}) {
  let filtered = chunks;

  if (filters.types && filters.types.length > 0) {
    filtered = filtered.filter((c) => filters.types.includes(c.type));
  }

  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter((c) => {
      const chunkTags = c.metadata.tags || [];
      return filters.tags.some((tag) => chunkTags.includes(tag));
    });
  }

  if (filters.tech && filters.tech.length > 0) {
    filtered = filtered.filter((c) => {
      const chunkTechs = c.metadata.techFilters || [];
      return filters.tech.some((t) => chunkTechs.includes(t));
    });
  }

  return filtered;
}

export function getChunkStats(chunks) {
  const stats = {
    total: chunks.length,
    byType: {},
    byTag: {},
    byTech: {},
    totalTokens: 0
  };

  for (const chunk of chunks) {
    // By type
    stats.byType[chunk.type] = (stats.byType[chunk.type] || 0) + 1;

    // By tag
    if (Array.isArray(chunk.metadata.tags)) {
      for (const tag of chunk.metadata.tags) {
        stats.byTag[tag] = (stats.byTag[tag] || 0) + 1;
      }
    }

    // By tech
    if (Array.isArray(chunk.metadata.techFilters)) {
      for (const tech of chunk.metadata.techFilters) {
        stats.byTech[tech] = (stats.byTech[tech] || 0) + 1;
      }
    }

    stats.totalTokens += chunk.tokens || 0;
  }

  return stats;
}
