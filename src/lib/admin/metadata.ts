import fs from "node:fs";
import path from "node:path";
import { readFileSync } from "node:fs";
import { parseFrontmatter } from "./fs";

const CONTENT_DIR = path.join(process.cwd(), "content");
const INDEX_PATH = path.join(CONTENT_DIR, "_index.json");

/* ── Types ── */

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  description: string;
  cover?: string;
  tags: string[];
  draft: boolean;
  author: string;
  series?: string;
  seriesOrder?: number;
  lang: string;
  year: string;
  permalink: string;
  readingTime: number;
}

export interface ProjectMeta {
  slug: string;
  title: string;
  date: string;
  description: string;
  cover?: string;
  tags: string[];
  category: string;
  engine?: string;
  featured: boolean;
  status: string;
  year: string;
  permalink: string;
}

export interface MetadataIndex {
  generatedAt: string;
  posts: PostMeta[];
  projects: ProjectMeta[];
}

/* ── Reading time estimation ── */

function estimateReadingTime(text: string): number {
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const englishWords = (text.replace(/[一-鿿]/g, "").match(/\b[a-zA-Z]+\b/g) || []).length;
  const minutes = chineseChars / 400 + englishWords / 200;
  return Math.max(1, Math.round(minutes));
}

/* ── Index Generation ── */

/** Generate the metadata index from raw MDX files. Writes to content/_index.json. */
export function generateMetadataIndex(): MetadataIndex {
  const posts = generatePostMetadata();
  const projects = generateProjectMetadata();

  const index: MetadataIndex = {
    generatedAt: new Date().toISOString(),
    posts,
    projects,
  };

  fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf-8");
  return index;
}

/** Read the metadata index from disk. Returns null if not found. */
export function readMetadataIndex(): MetadataIndex | null {
  if (!fs.existsSync(INDEX_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(INDEX_PATH, "utf-8"));
  } catch {
    return null;
  }
}

/* ── Internal helpers ── */

function generatePostMetadata(): PostMeta[] {
  const blogDir = path.join(CONTENT_DIR, "blog");
  if (!fs.existsSync(blogDir)) return [];

  const files = fs.readdirSync(blogDir).filter((f) => f.endsWith(".mdx"));

  return files.map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const raw = readFileSync(path.join(blogDir, filename), "utf-8");
    const { data, body } = parseFrontmatter(raw);

    const year = data.date?.slice(0, 4) ?? "0000";
    const readingTime = estimateReadingTime(body);

    return {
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
      year,
      permalink: `/blog/${slug}`,
      readingTime,
    };
  });
}

function generateProjectMetadata(): ProjectMeta[] {
  const portfolioDir = path.join(CONTENT_DIR, "portfolio");
  if (!fs.existsSync(portfolioDir)) return [];

  const files = fs.readdirSync(portfolioDir).filter((f) => f.endsWith(".mdx"));

  return files.map((filename) => {
    const slug = filename.replace(/\.mdx$/, "");
    const raw = readFileSync(path.join(portfolioDir, filename), "utf-8");
    const { data } = parseFrontmatter(raw);

    const year = data.date?.slice(0, 4) ?? "0000";

    return {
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
      year,
      permalink: `/portfolio/${slug}`,
    };
  });
}
