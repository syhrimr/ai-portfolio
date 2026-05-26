import { readFile, readdir, stat } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import YAML from "yaml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../../../");
const KNOWLEDGE_ROOT = path.join(ROOT_DIR, "knowledge");

async function pathExists(targetPath) {
  try {
    await stat(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function resolveKnowledgePath(subpath) {
  const candidate = path.join(KNOWLEDGE_ROOT, subpath);
  if (await pathExists(candidate)) {
    return candidate;
  }
  throw new Error(`Unable to resolve knowledge path for ${subpath}`);
}

async function listFiles(directory, extensions = [".md", ".json"]) {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      result.push(...(await listFiles(entryPath, extensions)));
      continue;
    }
    if (extensions.includes(path.extname(entry.name).toLowerCase())) {
      result.push(entryPath);
    }
  }
  return result;
}

async function readJson(filePath) {
  const raw = await readFile(filePath, "utf-8");
  if (!raw.trim()) {
    return null;
  }
  return JSON.parse(raw);
}

async function readYaml(filePath) {
  const raw = await readFile(filePath, "utf-8");
  return YAML.parse(raw);
}

function documentIdFromPath(filePath) {
  return path.relative(ROOT_DIR, filePath).replace(/\\/g, "/");
}

function normalizeSource(filePath) {
  return path.relative(ROOT_DIR, filePath).replace(/\\/g, "/");
}

function normalizeProfileContent(payload) {
  const lines = [];
  if (payload.summary) {
    lines.push(payload.summary.trim());
  }
  if (payload.skills?.length) {
    lines.push(`Skills: ${payload.skills.join(", ")}`);
  }
  if (payload.primary_roles?.length) {
    lines.push(`Primary roles: ${payload.primary_roles.join(", ")}`);
  }
  if (payload.contact_links?.length) {
    lines.push("Contact:");
    for (const link of payload.contact_links) {
      if (link.type && link.url) {
        lines.push(`- ${link.type}: ${link.url}`);
      }
    }
  }
  return lines.join("\n\n");
}

export async function loadProfileDocument() {
  const filePath = await resolveKnowledgePath(
    path.join("profile", "index.yaml")
  );
  const payload = await readYaml(filePath);
  if (!payload || typeof payload !== "object") {
    return null;
  }
  return {
    id: documentIdFromPath(filePath),
    type: "profile",
    source: normalizeSource(filePath),
    content: normalizeProfileContent(payload),
    metadata: {
      ...payload,
      documentType: "profile"
    }
  };
}

export async function loadExperienceDocuments() {
  const experienceDir = await resolveKnowledgePath("experiences");
  const files = await listFiles(experienceDir, [".json"]);
  const documents = [];

  for (const filePath of files) {
    const payload = await readJson(filePath);
    if (!payload || typeof payload !== "object") {
      continue;
    }
    const contentParts = [];
    if (payload.role) {
      contentParts.push(`Role: ${payload.role}`);
    }
    if (payload.company) {
      contentParts.push(`Company: ${payload.company}`);
    }
    if (payload.business_domain) {
      contentParts.push(`Business domain: ${payload.business_domain}`);
    }
    if (payload.architecture_notes) {
      contentParts.push(`Architecture notes:\n${payload.architecture_notes}`);
    }
    if (payload.responsibilities?.length) {
      contentParts.push(
        `Responsibilities:\n- ${payload.responsibilities.join("\n- ")}`
      );
    }
    if (payload.achievements?.length) {
      contentParts.push(
        `Achievements:\n- ${payload.achievements.join("\n- ")}`
      );
    }
    if (payload.impact_metrics?.length) {
      contentParts.push(
        `Impact metrics:\n- ${payload.impact_metrics.join("\n- ")}`
      );
    }

    documents.push({
      id: documentIdFromPath(filePath),
      type: "experience",
      source: normalizeSource(filePath),
      content: contentParts.join("\n\n").trim(),
      metadata: {
        ...payload,
        documentType: "experience"
      }
    });
  }

  return documents;
}

export async function loadMarkdownDocuments(bucket, documentType) {
  const rootDir = await resolveKnowledgePath(bucket);
  const files = await listFiles(rootDir, [".md"]);
  return Promise.all(
    files.map(async (filePath) => ({
      id: documentIdFromPath(filePath),
      type: documentType,
      source: normalizeSource(filePath),
      content: await readFile(filePath, "utf-8"),
      metadata: {
        fileName: path.basename(filePath),
        documentType,
        bucket
      }
    }))
  );
}

export async function loadFaqDocument() {
  const filePath = await resolveKnowledgePath(path.join("faq", "index.json"));
  const payload = await readJson(filePath);
  if (!payload) {
    return null;
  }

  let qas = [];
  if (Array.isArray(payload)) {
    qas = payload;
  } else if (payload.faqs) {
    qas = payload.faqs;
  } else if (payload.questions) {
    qas = payload.questions;
  } else {
    qas = Object.entries(payload).map(([question, answer]) => ({
      question,
      answer
    }));
  }

  return {
    id: documentIdFromPath(filePath),
    type: "faq",
    source: normalizeSource(filePath),
    content: "FAQ index",
    metadata: {
      qas,
      documentType: "faq"
    }
  };
}

export async function loadKnowledgeDocuments() {
  const documents = [];

  const profile = await loadProfileDocument().catch(() => null);
  if (profile) {
    documents.push(profile);
  }

  documents.push(...(await loadExperienceDocuments()).filter(Boolean));
  documents.push(
    ...(await loadMarkdownDocuments("projects", "project")).filter(Boolean)
  );
  documents.push(
    ...(await loadMarkdownDocuments("snippets", "snippet")).filter(Boolean)
  );
  const faq = await loadFaqDocument().catch(() => null);
  if (faq) {
    documents.push(faq);
  }

  return documents;
}
