import { type TFile, type TFolder, Notice } from "obsidian";
import { ApiClient, type SyncSettings } from "./api-client";
import { convertFile } from "./converter";
import { processImages } from "./image-handler";

/**
 * Generate a URL-safe slug from a title.
 */
function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Determine the collection type from frontmatter or file path.
 */
function determineCollection(
  frontmatter: Record<string, unknown>,
  filePath: string,
  defaultCollection: "posts" | "projects"
): "posts" | "projects" {
  // Check frontmatter field
  if (frontmatter.collection === "projects" || frontmatter.collection === "posts") {
    return frontmatter.collection;
  }

  // Check file path
  const lowerPath = filePath.toLowerCase();
  if (lowerPath.includes("portfolio") || lowerPath.includes("project")) {
    return "projects";
  }
  if (lowerPath.includes("blog") || lowerPath.includes("post")) {
    return "posts";
  }

  return defaultCollection;
}

/**
 * Push a single file from the Obsidian vault to the website.
 */
export async function pushFile(
  file: TFile,
  content: string,
  settings: SyncSettings
): Promise<void> {
  const client = new ApiClient(settings);

  // Parse and convert
  const { frontmatter, body } = convertFile(content);

  // Determine collection
  const collection = determineCollection(frontmatter, file.path, settings.defaultCollection);
  const collectionFolder = collection === "posts" ? "posts" : "projects";

  // Generate slug from title or filename
  const title = (frontmatter.title as string) ?? file.basename;
  const slug = slugify(title);

  // Process images
  let images: { name: string; data: string }[] = [];
  let imageMapping: Record<string, string> = {};

  if (settings.autoUploadImages) {
    const result = await processImages(file.vault, body, slug, collectionFolder);
    images = result.images;
    imageMapping = result.imageMapping;
  }

  // Remove collection field from frontmatter (not part of MDX schema)
  const { collection: _, ...cleanFrontmatter } = frontmatter as Record<string, unknown> & {
    collection?: string;
  };

  // Push to server
  const notice = new Notice(`正在推送: ${title}...`, 0);

  try {
    const response = await client.pushPost({
      collection,
      slug,
      frontmatter: cleanFrontmatter as SyncSettings["defaultCollection"] extends "posts"
        ? Record<string, unknown>
        : Record<string, unknown>,
      body,
      images: images.length > 0 ? images : undefined,
      imageMapping: Object.keys(imageMapping).length > 0 ? imageMapping : undefined,
    });

    notice.hide();
    new Notice(
      `推送成功: ${response.slug} (${response.imagesUploaded} 张图片已上传)`,
      5000
    );
  } catch (error) {
    notice.hide();
    const message = error instanceof Error ? error.message : "未知错误";
    new Notice(`推送失败: ${message}`, 8000);
    throw error;
  }
}

/**
 * Push all files in a folder.
 */
export async function pushFolder(
  folder: TFolder,
  settings: SyncSettings
): Promise<void> {
  const files = folder.children.filter(
    (f): f is TFile => f instanceof TFile && /\.(md|mdx)$/i.test(f.name)
  );

  if (files.length === 0) {
    new Notice("该文件夹中没有 Markdown 文件");
    return;
  }

  const notice = new Notice(`正在推送 ${files.length} 个文件...`, 0);
  let success = 0;
  let failed = 0;

  for (const file of files) {
    try {
      const content = await file.vault.read(file);
      await pushFile(file, content, settings);
      success++;
    } catch {
      failed++;
    }
  }

  notice.hide();
  new Notice(`推送完成: ${success} 成功, ${failed} 失败`, 5000);
}

/**
 * Check connection to the sync server.
 */
export async function checkConnection(
  settings: SyncSettings
): Promise<boolean> {
  try {
    const client = new ApiClient(settings);
    const status = await client.checkStatus();
    return status.ok;
  } catch {
    return false;
  }
}
