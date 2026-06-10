/**
 * Build-time metadata index generator.
 * Run after velite builds to create a lightweight content/_index.json
 * for fast list queries without loading full MDX bodies.
 *
 * Usage: node scripts/generate-metadata.mjs
 */

import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const CONTENT_DIR = join(process.cwd(), "content");
const INDEX_PATH = join(CONTENT_DIR, "_index.json");

/* ── Simple frontmatter parser (no deps) ── */

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { data: { title: "Untitled", date: new Date().toISOString().slice(0, 10) }, body: raw };
  }

  const yamlStr = match[1];
  const body = match[2];
  const data = {};

  const lines = yamlStr.split("\n");
  let currentKey = "";
  let inNested = false;
  const nestedObj = {};

  for (const line of lines) {
    const nestedMatch = line.match(/^  (\w+):\s*"?([^"]*)"?\s*$/);
    if (nestedMatch && inNested) {
      const val = nestedMatch[2].trim();
      if (val) nestedObj[nestedMatch[1]] = val;
      continue;
    }

    const kvMatch = line.match(/^(\w+):\s*(.*)$/);
    if (kvMatch) {
      if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
        data[currentKey] = { ...nestedObj };
        for (const k of Object.keys(nestedObj)) delete nestedObj[k];
      }
      inNested = false;

      const key = kvMatch[1];
      let val = kvMatch[2].trim();

      if (val === "") {
        currentKey = key;
        inNested = true;
        continue;
      }

      if (typeof val === "string" && val.startsWith("[") && val.endsWith("]")) {
        try {
          val = JSON.parse(val);
        } catch {
          val = val.slice(1, -1).split(",").map((s) => s.trim().replace(/"/g, ""));
        }
      } else if (val === "true") val = true;
      else if (val === "false") val = false;
      else if (typeof val === "string" && /^\d+$/.test(val)) val = Number(val);
      else if (typeof val === "string" && val.startsWith('"') && val.endsWith('"')) {
        val = val.slice(1, -1);
      }

      data[key] = val;
      currentKey = key;
    }
  }

  if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
    data[currentKey] = { ...nestedObj };
  }

  return { data, body };
}

/* ── Reading time ── */

function estimateReadingTime(text) {
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const englishWords = (text.replace(/[一-鿿]/g, "").match(/\b[a-zA-Z]+\b/g) || []).length;
  const minutes = chineseChars / 400 + englishWords / 200;
  return Math.max(1, Math.round(minutes));
}

/* ── Generate ── */

function generate() {
  const posts = [];
  const projects = [];

  // Posts
  const blogDir = join(CONTENT_DIR, "blog");
  if (existsSync(blogDir)) {
    for (const file of readdirSync(blogDir).filter((f) => f.endsWith(".mdx"))) {
      const slug = file.replace(/\.mdx$/, "");
      const raw = readFileSync(join(blogDir, file), "utf-8");
      const { data, body } = parseFrontmatter(raw);

      posts.push({
        slug,
        title: data.title || "Untitled",
        date: data.date || "",
        updated: data.updated,
        description: data.description || "",
        cover: data.cover,
        tags: data.tags || [],
        draft: data.draft ?? false,
        author: data.author || "叶以翔",
        series: data.series,
        seriesOrder: data.seriesOrder,
        lang: data.lang || "zh",
        year: data.date?.slice(0, 4) ?? "0000",
        permalink: `/blog/${slug}`,
        readingTime: estimateReadingTime(body),
      });
    }
  }

  // Projects
  const portfolioDir = join(CONTENT_DIR, "portfolio");
  if (existsSync(portfolioDir)) {
    for (const file of readdirSync(portfolioDir).filter((f) => f.endsWith(".mdx"))) {
      const slug = file.replace(/\.mdx$/, "");
      const raw = readFileSync(join(portfolioDir, file), "utf-8");
      const { data } = parseFrontmatter(raw);

      projects.push({
        slug,
        title: data.title || "Untitled",
        date: data.date || "",
        description: data.description || "",
        cover: data.cover,
        tags: data.tags || [],
        category: data.category || "other",
        engine: data.engine,
        featured: data.featured ?? false,
        status: data.status || "completed",
        year: data.date?.slice(0, 4) ?? "0000",
        permalink: `/portfolio/${slug}`,
      });
    }
  }

  const index = {
    generatedAt: new Date().toISOString(),
    posts,
    projects,
  };

  writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf-8");
  console.log(`✓ Metadata index generated: ${posts.length} posts, ${projects.length} projects`);
}

generate();
