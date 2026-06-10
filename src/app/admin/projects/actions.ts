"use server";

import { revalidatePath } from "next/cache";
import {
  writeMdxFile,
  deleteMdxFile,
  slugExists,
  slugify,
  parseFrontmatter,
  type FrontmatterData,
} from "@/lib/admin/fs";
import { generateMetadataIndex } from "@/lib/admin/metadata";

/** Create a new project from form data. */
export async function createProject(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const category = formData.get("category") as string;
  const engine = formData.get("engine") as string;
  const tagsStr = formData.get("tags") as string;
  const featured = formData.get("featured") === "on";
  const status = (formData.get("status") as string) || "completed";
  const cover = (formData.get("cover") as string) || undefined;
  const body = (formData.get("body") as string) || "";

  // Links
  const github = formData.get("links.github") as string;
  const play = formData.get("links.play") as string;
  const download = formData.get("links.download") as string;
  const bilibili = formData.get("links.bilibili") as string;

  if (!title || !date || !category) {
    return { error: "标题、日期和分类为必填项" };
  }

  const slug = slugify(title);
  if (slugExists("projects", slug)) {
    return { error: `Slug "${slug}" 已存在，请修改标题` };
  }

  const tags = tagsStr
    ? tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const links: FrontmatterData["links"] = {};
  if (github) links.github = github;
  if (play) links.play = play;
  if (download) links.download = download;
  if (bilibili) links.bilibili = bilibili;

  const data: FrontmatterData = {
    title,
    date,
    description: description || undefined,
    tags,
    category,
    engine: engine || undefined,
    links,
    featured,
    status,
    cover,
  };

  writeMdxFile("projects", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  return { success: true, slug };
}

/** Update an existing project. */
export async function updateProject(slug: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const category = formData.get("category") as string;
  const engine = formData.get("engine") as string;
  const tagsStr = formData.get("tags") as string;
  const featured = formData.get("featured") === "on";
  const status = (formData.get("status") as string) || "completed";
  const cover = (formData.get("cover") as string) || undefined;
  const body = formData.get("body") as string;

  const github = formData.get("links.github") as string;
  const play = formData.get("links.play") as string;
  const download = formData.get("links.download") as string;
  const bilibili = formData.get("links.bilibili") as string;

  if (!title || !date || !category) {
    return { error: "标题、日期和分类为必填项" };
  }

  const tags = tagsStr
    ? tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const links: FrontmatterData["links"] = {};
  if (github) links.github = github;
  if (play) links.play = play;
  if (download) links.download = download;
  if (bilibili) links.bilibili = bilibili;

  const data: FrontmatterData = {
    title,
    date,
    description: description || undefined,
    tags,
    category,
    engine: engine || undefined,
    links,
    featured,
    status,
    cover,
  };

  writeMdxFile("projects", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${slug}`);
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${slug}`);
  return { success: true };
}

/** Delete a project by slug. */
export async function deleteProject(slug: string) {
  const deleted = deleteMdxFile("projects", slug);
  if (!deleted) return { error: "项目不存在" };
  generateMetadataIndex();
  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  return { success: true };
}

/** Upload an MDX project file. */
export async function uploadProject(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file || !file.name.endsWith(".mdx")) {
    return { error: "请上传 .mdx 文件" };
  }

  const content = await file.text();
  const { data, body } = parseFrontmatter(content);
  const slug = file.name.replace(/\.mdx$/, "");

  if (slugExists("projects", slug)) {
    return { error: `Slug "${slug}" 已存在，请先删除或重命名已有项目` };
  }

  writeMdxFile("projects", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  return { success: true, slug };
}
