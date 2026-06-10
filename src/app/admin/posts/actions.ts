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

/** Create a new post from form data. */
export async function createPost(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const category = formData.get("category") as string;
  const tagsStr = formData.get("tags") as string;
  const draft = formData.get("draft") === "on";
  const cover = (formData.get("cover") as string) || undefined;
  const body = (formData.get("body") as string) || "";

  if (!title || !date) {
    return { error: "标题和日期为必填项" };
  }

  const slug = slugify(title);
  if (slugExists("posts", slug)) {
    return { error: `Slug "${slug}" 已存在，请修改标题` };
  }

  const tags = tagsStr
    ? tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const data: FrontmatterData = {
    title,
    date,
    description: description || undefined,
    category: category || undefined,
    tags,
    draft,
    cover,
  };

  writeMdxFile("posts", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  return { success: true, slug };
}

/** Update an existing post. */
export async function updatePost(slug: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const date = formData.get("date") as string;
  const category = formData.get("category") as string;
  const tagsStr = formData.get("tags") as string;
  const draft = formData.get("draft") === "on";
  const cover = (formData.get("cover") as string) || undefined;
  const body = formData.get("body") as string;

  if (!title || !date) {
    return { error: "标题和日期为必填项" };
  }

  const tags = tagsStr
    ? tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const data: FrontmatterData = {
    title,
    date,
    description: description || undefined,
    category: category || undefined,
    tags,
    draft,
    cover,
  };

  writeMdxFile("posts", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/posts");
  revalidatePath(`/admin/posts/${slug}`);
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  return { success: true };
}

/** Delete a post by slug. */
export async function deletePost(slug: string) {
  const deleted = deleteMdxFile("posts", slug);
  if (!deleted) return { error: "文章不存在" };
  generateMetadataIndex();
  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  return { success: true };
}

/** Upload an MDX file. */
export async function uploadPost(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file || !file.name.endsWith(".mdx")) {
    return { error: "请上传 .mdx 文件" };
  }

  const content = await file.text();
  const { data, body } = parseFrontmatter(content);
  const slug = file.name.replace(/\.mdx$/, "");

  if (slugExists("posts", slug)) {
    return { error: `Slug "${slug}" 已存在，请先删除或重命名已有文章` };
  }

  writeMdxFile("posts", slug, data, body);
  generateMetadataIndex();
  revalidatePath("/admin/posts");
  revalidatePath("/blog");
  return { success: true, slug };
}
