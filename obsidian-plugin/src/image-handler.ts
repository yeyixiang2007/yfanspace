import { type TFile, type Vault } from "obsidian";
import { type BinaryLike } from "node:fs";

export interface ImageInfo {
  /** Original reference in the markdown body */
  originalRef: string;
  /** Filename (e.g. "photo.png") */
  filename: string;
  /** The Obsidian TFile, if found in vault */
  file: TFile | null;
}

export interface ProcessedImage {
  /** Filename to send to server */
  name: string;
  /** Base64-encoded file content */
  data: string;
  /** New public path on server (e.g. /static/images/posts/my-slug/photo.png) */
  publicPath: string;
  /** Original reference to replace in body */
  originalRef: string;
}

/**
 * Parse image references from a markdown body.
 * Matches both standard markdown images and Obsidian embeds.
 */
export function parseImageRefs(body: string): string[] {
  const refs: string[] = [];

  // Standard markdown: ![alt](path)
  const mdImageRegex = /!\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = mdImageRegex.exec(body)) !== null) {
    const src = match[1];
    // Skip URLs (http/https)
    if (!src.startsWith("http://") && !src.startsWith("https://")) {
      refs.push(src);
    }
  }

  // Obsidian embeds: ![[file]] (should already be converted, but handle just in case)
  const obsidianRegex = /!\[\[([^\]|]+?)(?:\|[^\]]*)?\]\]/g;
  while ((match = obsidianRegex.exec(body)) !== null) {
    refs.push(match[1]);
  }

  return [...new Set(refs)]; // deduplicate
}

/**
 * Resolve an image reference to a TFile in the Obsidian vault.
 */
export function resolveImageFile(vault: Vault, ref: string): TFile | null {
  // Try exact path first
  let file = vault.getAbstractFileByPath(ref);
  if (file instanceof TFile) return file;

  // Try searching by filename in all attachments
  const files = vault.getFiles();
  const filename = ref.split("/").pop() ?? ref;
  const found = files.find(
    (f) =>
      f.name === filename &&
      /\.(png|jpe?g|gif|webp|svg|avif|bmp|ico)$/i.test(f.name)
  );

  return found ?? null;
}

/**
 * Read a file from the vault as base64.
 */
export async function readFileAsBase64(
  vault: Vault,
  file: TFile
): Promise<string> {
  const buffer = await vault.readBinary(file);
  return arrayBufferToBase64(buffer);
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Process all images in a body string:
 * - Find image references
 * - Read files from vault
 * - Build image data + path mapping for the server
 */
export async function processImages(
  vault: Vault,
  body: string,
  slug: string,
  collectionFolder: "posts" | "projects"
): Promise<{
  images: { name: string; data: string }[];
  imageMapping: Record<string, string>;
}> {
  const refs = parseImageRefs(body);
  const images: { name: string; data: string }[] = [];
  const imageMapping: Record<string, string> = {};

  for (const ref of refs) {
    const file = resolveImageFile(vault, ref);
    if (!file) continue;

    const data = await readFileAsBase64(vault, file);
    const publicPath = `/static/images/${collectionFolder}/${slug}/${file.name}`;

    images.push({ name: file.name, data });
    imageMapping[ref] = publicPath;
  }

  return { images, imageMapping };
}
