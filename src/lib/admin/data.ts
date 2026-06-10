import fs from "node:fs";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content");

const HEATMAP_SIZE = 8;

/* ── Heatmap generation ── */

/** Generate a deterministic pseudo-random heatmap grid. */
function generateRandomHeatmap(intensity: number): number[][] {
  const threshold = Math.max(0.1, Math.min(1, intensity));
  const grid: number[][] = [];
  for (let r = 0; r < HEATMAP_SIZE; r++) {
    const row: number[] = [];
    for (let c = 0; c < HEATMAP_SIZE; c++) {
      const seed = (r * 7 + c * 13 + 5) % 10;
      const normalized = seed / 10;
      if (normalized > threshold * 1.2) row.push(0);
      else if (normalized > threshold * 0.7) row.push(1);
      else if (normalized > threshold * 0.3) row.push(2);
      else row.push(3);
    }
    grid.push(row);
  }
  return grid;
}

/** Build a heatmap from article publish dates (64 cells = 64 weeks). */
function generateArticleHeatmap(): number[][] {
  const BLOG_DIR = path.join(CONTENT_DIR, "blog");
  if (!fs.existsSync(BLOG_DIR)) return generateRandomHeatmap(0.3);

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  const now = new Date();

  // Count articles per week for the last 64 weeks
  const weekCounts = new Array(HEATMAP_SIZE * HEATMAP_SIZE).fill(0);

  for (const file of files) {
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf-8");
    const dateMatch = raw.match(/^date:\s*"?(\d{4}-\d{2}-\d{2})"?/m);
    if (!dateMatch) continue;
    const pubDate = new Date(dateMatch[1]);
    const weeksAgo = Math.floor(
      (now.getTime() - pubDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
    );
    const index = HEATMAP_SIZE * HEATMAP_SIZE - 1 - weeksAgo;
    if (index >= 0 && index < HEATMAP_SIZE * HEATMAP_SIZE) {
      weekCounts[index]++;
    }
  }

  // Map counts to 0-3 levels
  const maxCount = Math.max(1, ...weekCounts);
  const grid: number[][] = [];
  for (let r = 0; r < HEATMAP_SIZE; r++) {
    const row: number[] = [];
    for (let c = 0; c < HEATMAP_SIZE; c++) {
      const count = weekCounts[r * HEATMAP_SIZE + c];
      if (count === 0) row.push(0);
      else if (count <= maxCount * 0.33) row.push(1);
      else if (count <= maxCount * 0.66) row.push(2);
      else row.push(3);
    }
    grid.push(row);
  }
  return grid;
}

/** Fetch GitHub contribution data and build a heatmap. Falls back to random on failure. */
async function generateGithubHeatmap(username: string): Promise<number[][]> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error("API error");
    const data = (await res.json()) as { contributions: { date: string; count: number }[] };
    const contributions = data.contributions;

    // Take the last 64 entries
    const recent = contributions.slice(-HEATMAP_SIZE * HEATMAP_SIZE);
    const maxCount = Math.max(1, ...recent.map((c) => c.count));

    const grid: number[][] = [];
    for (let r = 0; r < HEATMAP_SIZE; r++) {
      const row: number[] = [];
      for (let c = 0; c < HEATMAP_SIZE; c++) {
        const entry = recent[r * HEATMAP_SIZE + c];
        if (!entry || entry.count === 0) row.push(0);
        else if (entry.count <= maxCount * 0.33) row.push(1);
        else if (entry.count <= maxCount * 0.66) row.push(2);
        else row.push(3);
      }
      grid.push(row);
    }
    return grid;
  } catch {
    // Fallback to random
    return generateRandomHeatmap(0.4);
  }
}

/** Generate heatmap data based on config. Returns 8×8 grid of 0-3 levels. */
export async function generateHeatmapData(config?: HeatmapConfig): Promise<number[][]> {
  if (!config) return generateRandomHeatmap(0.5);

  switch (config.mode) {
    case "articles":
      return generateArticleHeatmap();
    case "github":
      if (config.githubUsername) {
        return generateGithubHeatmap(config.githubUsername);
      }
      return generateRandomHeatmap(0.4);
    case "random":
    default:
      return generateRandomHeatmap(config.intensity ?? 0.5);
  }
}

/** Synchronous version for server components that don't need async. */
export function generateHeatmapDataSync(config?: HeatmapConfig): number[][] {
  if (!config) return generateRandomHeatmap(0.5);

  switch (config.mode) {
    case "articles":
      return generateArticleHeatmap();
    case "random":
      return generateRandomHeatmap(config.intensity ?? 0.5);
    case "github":
      // GitHub mode needs async fetch; fallback to random for sync calls
      return generateRandomHeatmap(0.4);
    default:
      return generateRandomHeatmap(0.5);
  }
}

/* ── Profile ── */

export interface HeatmapConfig {
  mode: "random" | "github" | "articles";
  /** Random mode: 0-1, controls density of activity */
  intensity?: number;
  /** GitHub mode: username to pull contributions from */
  githubUsername?: string;
}

export interface ProfileData {
  name: string;
  role: string;
  university: string;
  major: string;
  bio: string;
  avatarLetter: string;
  focusAreas: { label: string; icon: string }[];
  tools: { name: string; color: string }[];
  socialLinks: {
    github?: string;
    email?: string;
  };
  heatmap?: HeatmapConfig;
}

const PROFILE_PATH = path.join(CONTENT_DIR, "profile.json");

export function readProfile(): ProfileData {
  if (!fs.existsSync(PROFILE_PATH)) {
    return {
      name: "",
      role: "",
      university: "",
      major: "",
      bio: "",
      avatarLetter: "",
      focusAreas: [],
      tools: [],
      socialLinks: {},
    };
  }
  return JSON.parse(fs.readFileSync(PROFILE_PATH, "utf-8"));
}

export function writeProfile(data: ProfileData): void {
  fs.writeFileSync(PROFILE_PATH, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

/* ── Timeline ── */

export interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  icon: string;
  category: "education" | "work" | "project" | "award";
}

const TIMELINE_PATH = path.join(CONTENT_DIR, "timeline.json");

export function listTimeline(): TimelineEntry[] {
  if (!fs.existsSync(TIMELINE_PATH)) return [];
  const entries: TimelineEntry[] = JSON.parse(
    fs.readFileSync(TIMELINE_PATH, "utf-8")
  );
  return entries.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function writeTimeline(entries: TimelineEntry[]): void {
  fs.writeFileSync(
    TIMELINE_PATH,
    JSON.stringify(entries, null, 2) + "\n",
    "utf-8"
  );
}

export function getTimelineEntry(id: string): TimelineEntry | null {
  const entries = listTimeline();
  return entries.find((e) => e.id === id) ?? null;
}

export function addTimelineEntry(entry: Omit<TimelineEntry, "id">): TimelineEntry {
  const entries = listTimeline();
  const id = String(Date.now());
  const newEntry = { ...entry, id };
  entries.push(newEntry);
  writeTimeline(entries);
  return newEntry;
}

export function updateTimelineEntry(
  id: string,
  data: Omit<TimelineEntry, "id">
): boolean {
  const entries = listTimeline();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return false;
  entries[index] = { ...data, id };
  writeTimeline(entries);
  return true;
}

export function deleteTimelineEntry(id: string): boolean {
  const entries = listTimeline();
  const filtered = entries.filter((e) => e.id !== id);
  if (filtered.length === entries.length) return false;
  writeTimeline(filtered);
  return true;
}
