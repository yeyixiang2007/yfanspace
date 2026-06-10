import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");

/* ── Types ── */

export interface FrontmatterData {
  title: string;
  date: string;
  updated?: string;
  description?: string;
  tags?: string[];
  draft?: boolean;
  cover?: string;
  author?: string;
  series?: string;
  seriesOrder?: number;
  lang?: string;
  canonical?: string;
  // Project-specific
  category?: string;
  engine?: string;
  links?: {
    github?: string;
    play?: string;
    download?: string;
    bilibili?: string;
  };
  featured?: boolean;
  status?: string;
}

export interface MdxFileEntry {
  slug: string;
  filename: string;
  frontmatter: FrontmatterData;
  body: string;
}

/* ── Helpers ── */

function getCollectionDir(collection: "posts" | "projects"): string {
  const dirName = collection === "posts" ? "blog" : "portfolio";
  return path.join(CONTENT_DIR, dirName);
}

/** Parse YAML frontmatter from raw MDX content (simple parser, no external deps). */
export function parseFrontmatter(raw: string): {
  data: FrontmatterData;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return {
      data: { title: "Untitled", date: new Date().toISOString().slice(0, 10) },
      body: raw,
    };
  }

  const yamlStr = match[1];
  const body = match[2];
  const data: Record<string, unknown> = {};

  // Simple YAML parser — handles flat keys, arrays, nested objects (1 level)
  const lines = yamlStr.split("\n");
  let currentKey = "";
  let inNested = false;
  const nestedObj: Record<string, string> = {};

  for (const line of lines) {
    // Nested object (e.g. links:)
    const nestedMatch = line.match(/^  (\w+):\s*"?([^"]*)"?\s*$/);
    if (nestedMatch && inNested) {
      const val = nestedMatch[2].trim();
      if (val) nestedObj[nestedMatch[1]] = val;
      continue;
    }

    // Top-level key
    const kvMatch = line.match(/^(\w+):\s*(.*)$/);
    if (kvMatch) {
      // Save previous nested object if any
      if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
        data[currentKey] = { ...nestedObj };
        for (const k of Object.keys(nestedObj)) delete nestedObj[k];
      }
      inNested = false;

      const key = kvMatch[1];
      let val: unknown = kvMatch[2].trim();

      if (val === "") {
        // Could be a nested object or empty array
        currentKey = key;
        inNested = true;
        continue;
      }

      // Array: ["a", "b"]
      if (typeof val === "string" && val.startsWith("[") && val.endsWith("]")) {
        try {
          val = JSON.parse(val);
        } catch {
          val = (val as string)
            .slice(1, -1)
            .split(",")
            .map((s: string) => s.trim().replace(/"/g, ""));
        }
      }
      // Boolean
      else if (val === "true") val = true;
      else if (val === "false") val = false;
      // Number
      else if (typeof val === "string" && /^\d+$/.test(val)) val = Number(val);
      // Remove surrounding quotes
      else if (typeof val === "string" && val.startsWith('"') && val.endsWith('"')) {
        val = val.slice(1, -1);
      }

      data[key] = val;
      currentKey = key;
    }
  }

  // Flush last nested object
  if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
    data[currentKey] = { ...nestedObj };
  }

  return {
    data: data as unknown as FrontmatterData,
    body,
  };
}

/** Serialize frontmatter data + body back to MDX string. */
export function serializeFrontmatter(data: FrontmatterData, body: string): string {
  const lines: string[] = ["---"];

  lines.push(`title: "${data.title}"`);
  lines.push(`date: "${data.date}"`);
  if (data.updated) lines.push(`updated: "${data.updated}"`);
  if (data.description) lines.push(`description: "${data.description}"`);

  if (data.tags && data.tags.length > 0) {
    lines.push(`tags: [${data.tags.map((t) => `"${t}"`).join(", ")}]`);
  }

  if (data.draft !== undefined) lines.push(`draft: ${data.draft}`);
  if (data.cover) lines.push(`cover: ${data.cover}`);
  if (data.author) lines.push(`author: "${data.author}"`);
  if (data.series) lines.push(`series: "${data.series}"`);
  if (data.seriesOrder) lines.push(`seriesOrder: ${data.seriesOrder}`);
  if (data.lang) lines.push(`lang: "${data.lang}"`);
  if (data.canonical) lines.push(`canonical: "${data.canonical}"`);

  // Project-specific
  if (data.category) lines.push(`category: "${data.category}"`);
  if (data.engine) lines.push(`engine: "${data.engine}"`);

  if (data.links) {
    const { github, play, download, bilibili } = data.links;
    if (github || play || download || bilibili) {
      lines.push("links:");
      if (github) lines.push(`  github: "${github}"`);
      if (play) lines.push(`  play: "${play}"`);
      if (download) lines.push(`  download: "${download}"`);
      if (bilibili) lines.push(`  bilibili: "${bilibili}"`);
    }
  }

  if (data.featured !== undefined) lines.push(`featured: ${data.featured}`);
  if (data.status) lines.push(`status: "${data.status}"`);

  lines.push("---");
  lines.push("");

  return lines.join("\n") + body;
}

/* ── CRUD Operations ── */

/** List all MDX files in a collection with parsed frontmatter. */
export function listMdxFiles(collection: "posts" | "projects"): MdxFileEntry[] {
  const dir = getCollectionDir(collection);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));

  return files
    .map((filename) => {
      const filePath = path.join(dir, filename);
      const raw = fs.readFileSync(filePath, "utf-8");
      const { data, body } = parseFrontmatter(raw);
      const slug = filename.replace(/\.mdx$/, "");
      return { slug, filename, frontmatter: data, body };
    })
    .sort(
      (a, b) => new Date(b.frontmatter.date).getTime() - new Date(a.frontmatter.date).getTime()
    );
}

/** Read a single MDX file by slug. */
export function readMdxFile(collection: "posts" | "projects", slug: string): MdxFileEntry | null {
  const dir = getCollectionDir(collection);
  const filePath = path.join(dir, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, body } = parseFrontmatter(raw);
  return { slug, filename: `${slug}.mdx`, frontmatter: data, body };
}

/** Write (create or update) an MDX file. */
export function writeMdxFile(
  collection: "posts" | "projects",
  slug: string,
  data: FrontmatterData,
  body: string
): void {
  const dir = getCollectionDir(collection);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const filePath = path.join(dir, `${slug}.mdx`);
  const content = serializeFrontmatter(data, body);
  fs.writeFileSync(filePath, content, "utf-8");
}

/** Delete an MDX file by slug. */
export function deleteMdxFile(collection: "posts" | "projects", slug: string): boolean {
  const dir = getCollectionDir(collection);
  const filePath = path.join(dir, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

/** Check if a slug already exists. */
export function slugExists(collection: "posts" | "projects", slug: string): boolean {
  const dir = getCollectionDir(collection);
  return fs.existsSync(path.join(dir, `${slug}.mdx`));
}

/** Generate a slug from a title. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Handle file upload: save an uploaded MDX file to the collection. */
export function handleMdxUpload(
  collection: "posts" | "projects",
  filename: string,
  content: string
): { slug: string; data: FrontmatterData; body: string } {
  const { data, body } = parseFrontmatter(content);

  // Derive slug from filename
  const slug = filename.replace(/\.mdx$/, "").replace(/\.md$/, "");

  writeMdxFile(collection, slug, data, body);
  return { slug, data, body };
}

/** Get content stats for the dashboard. */
export function getContentStats(): {
  totalPosts: number;
  draftPosts: number;
  totalProjects: number;
  featuredProjects: number;
} {
  const posts = listMdxFiles("posts");
  const projects = listMdxFiles("projects");

  return {
    totalPosts: posts.length,
    draftPosts: posts.filter((p) => p.frontmatter.draft).length,
    totalProjects: projects.length,
    featuredProjects: projects.filter((p) => p.frontmatter.featured).length,
  };
}
