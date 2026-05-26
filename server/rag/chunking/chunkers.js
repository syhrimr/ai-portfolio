import path from "path";

function slugify(value) {
  return value
    .replace(/\s+/g, "_")
    .replace(/[^a-zA-Z0-9_\-\.]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();
}

function estimateTokens(text) {
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 0.75));
}

function chunkId(documentId, sectionKey, index) {
  const normalized = slugify(`${documentId}-${sectionKey}-${index}`);
  return normalized;
}

function normalizeSectionLabel(label) {
  return label ? String(label).trim() : "section";
}

function splitMarkdownSections(text) {
  const lines = text.split(/\r?\n/);
  const sections = [{ heading: "root", body: [] }];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      sections.push({ heading: headingMatch[2].trim(), body: [] });
      continue;
    }
    sections[sections.length - 1].body.push(line);
  }

  return sections
    .map((section) => {
      const heading = section.heading;
      const prefix = heading === "root" ? "" : `## ${heading}\n\n`;
      const text = `${prefix}${section.body.join("\n").trim()}`.trim();
      return { heading, text };
    })
    .filter((section) => section.text.length > 0);
}

function makeChunk(doc, sectionKey, text, extraMetadata = {}) {
  const id = chunkId(doc.id, sectionKey, extraMetadata.index ?? 0);
  return {
    id,
    documentId: doc.id,
    source: doc.source,
    type: doc.type,
    text,
    metadata: {
      ...doc.metadata,
      section: normalizeSectionLabel(sectionKey),
      ...extraMetadata
    },
    tokens: estimateTokens(text)
  };
}

export function chunkMarkdownDocument(doc) {
  const sections = splitMarkdownSections(doc.content);
  if (sections.length === 0) {
    return [];
  }

  return sections.map((section, index) =>
    makeChunk(doc, section.heading || `section-${index + 1}`, section.text, {
      index
    })
  );
}

export function chunkProfileDocument(doc) {
  const chunks = [];
  const metadata = { ...doc.metadata };

  if (doc.content?.trim()) {
    chunks.push(
      makeChunk(doc, "profile-summary", doc.content.trim(), {
        index: 0,
        ...metadata
      })
    );
  }

  if (Array.isArray(doc.metadata.skills) && doc.metadata.skills.length > 0) {
    chunks.push(
      makeChunk(
        doc,
        "profile-skills",
        `Skills:\n- ${doc.metadata.skills.join("\n- ")}`,
        { index: 1, skills: doc.metadata.skills }
      )
    );
  }

  if (
    Array.isArray(doc.metadata.contact_links) &&
    doc.metadata.contact_links.length > 0
  ) {
    chunks.push(
      makeChunk(
        doc,
        "profile-contacts",
        `Contact:\n${doc.metadata.contact_links
          .map((link) => `- ${link.type}: ${link.url}`)
          .join("\n")}`,
        { index: 2 }
      )
    );
  }

  return chunks;
}

export function chunkExperienceDocument(doc) {
  const chunks = [];
  const fields = [
    ["role", "Role"],
    ["company", "Company"],
    ["business_domain", "Business domain"],
    ["architecture_notes", "Architecture notes"],
    ["impact_metrics", "Impact metrics"]
  ];

  if (doc.content?.trim()) {
    chunks.push(
      makeChunk(doc, "experience-summary", doc.content.trim(), { index: 0 })
    );
  }

  for (const [key, label] of fields) {
    const value = doc.metadata[key];
    if (!value) {
      continue;
    }

    if (Array.isArray(value) && value.length > 0) {
      value.forEach((item, index) => {
        chunks.push(
          makeChunk(doc, `${key}-${index + 1}`, `${label}: ${item}`, {
            index: chunks.length,
            field: key
          })
        );
      });
      continue;
    }

    chunks.push(
      makeChunk(doc, key, `${label}: ${String(value).trim()}`, {
        index: chunks.length,
        field: key
      })
    );
  }

  return chunks;
}

export function chunkFaqDocument(doc) {
  const qas = Array.isArray(doc.metadata.qas) ? doc.metadata.qas : [];
  return qas
    .map((entry, index) => {
      if (!entry?.question || !entry?.answer) {
        return null;
      }
      return makeChunk(
        doc,
        `faq-${index + 1}`,
        `Q: ${entry.question.trim()}\nA: ${entry.answer.trim()}`,
        { index, question: entry.question.trim() }
      );
    })
    .filter(Boolean);
}

export function chunkDocument(doc) {
  switch (doc.type) {
    case "profile":
      return chunkProfileDocument(doc);
    case "experience":
      return chunkExperienceDocument(doc);
    case "faq":
      return chunkFaqDocument(doc);
    case "project":
    case "snippet":
      return chunkMarkdownDocument(doc);
    default:
      return chunkMarkdownDocument(doc);
  }
}
