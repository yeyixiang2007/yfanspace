"use server";

import fs from "node:fs";
import path from "node:path";

const IMAGES_DIR = path.join(process.cwd(), "public", "static", "images");
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".avif"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/* ── Types ── */

export interface ImageEntry {
  name: string;
  path: string; // public URL path (e.g. /static/images/posts/my-post/photo.webp)
  size: number;
  mtime: number; // timestamp ms
}

/* ── Helpers ── */

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function getExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return ext;
}

/* ── Server Actions ── */

/** Upload an image file to the images directory. */
export async function uploadImage(formData: FormData): Promise<{
  error?: string;
  path?: string;
  name?: string;
}> {
  const file = formData.get("file") as File;
  const folder = (formData.get("folder") as string) || "misc";

  if (!file || file.size === 0) {
    return { error: "请选择一个文件" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { error: "文件大小不能超过 10MB" };
  }

  const ext = getExtension(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { error: `不支持的文件格式。支持: ${ALLOWED_EXTENSIONS.join(", ")}` };
  }

  // Build target directory
  const targetDir = path.join(IMAGES_DIR, folder);
  ensureDir(targetDir);

  // Generate collision-safe filename: timestamp-originalname
  const timestamp = Date.now();
  const safeName = sanitizeFilename(file.name.replace(ext, ""));
  const filename = `${timestamp}-${safeName}${ext}`;
  const filePath = path.join(targetDir, filename);

  // Write file
  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  const publicPath = `/static/images/${folder}/${filename}`;
  return { path: publicPath, name: filename };
}

/** Delete an image file by its public path. */
export async function deleteImage(
  publicPath: string
): Promise<{ error?: string; success?: boolean }> {
  // Validate path is within images directory
  const relativePath = publicPath.replace(/^\/static\/images\//, "");
  const fullPath = path.join(IMAGES_DIR, relativePath);

  // Safety: ensure the resolved path is within IMAGES_DIR
  const resolved = path.resolve(fullPath);
  if (!resolved.startsWith(path.resolve(IMAGES_DIR))) {
    return { error: "无效的路径" };
  }

  if (!fs.existsSync(fullPath)) {
    return { error: "文件不存在" };
  }

  fs.unlinkSync(fullPath);

  // Clean up empty parent directories
  const parentDir = path.dirname(fullPath);
  if (parentDir !== IMAGES_DIR) {
    try {
      const remaining = fs.readdirSync(parentDir);
      if (remaining.length === 0) {
        fs.rmdirSync(parentDir);
      }
    } catch {
      // ignore
    }
  }

  return { success: true };
}

/** List all images, optionally filtered by a subfolder. */
export async function listImages(folder?: string): Promise<ImageEntry[]> {
  const searchDir = folder ? path.join(IMAGES_DIR, folder) : IMAGES_DIR;

  if (!fs.existsSync(searchDir)) return [];

  const entries: ImageEntry[] = [];

  function walk(dir: string, relativeTo: string) {
    const items = fs.readdirSync(dir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path.join(dir, item.name);
      const relPath = path.join(relativeTo, item.name);

      if (item.isDirectory()) {
        walk(fullPath, relPath);
      } else if (item.isFile()) {
        const ext = getExtension(item.name);
        if (ALLOWED_EXTENSIONS.includes(ext)) {
          const stat = fs.statSync(fullPath);
          entries.push({
            name: item.name,
            path: `/static/images/${relPath.replace(/\\/g, "/")}`,
            size: stat.size,
            mtime: stat.mtimeMs,
          });
        }
      }
    }
  }

  walk(searchDir, folder ?? "");

  // Sort by mtime descending (newest first)
  entries.sort((a, b) => b.mtime - a.mtime);
  return entries;
}

/** List available image folders (top-level directories under images/). */
export async function listImageFolders(): Promise<string[]> {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs
    .readdirSync(IMAGES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}
