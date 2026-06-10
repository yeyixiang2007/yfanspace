import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { requireApiKey } from "@/lib/admin/auth";
import { writeMdxFile, type FrontmatterData } from "@/lib/admin/fs";
import { generateMetadataIndex } from "@/lib/admin/metadata";

const IMAGES_DIR = path.join(process.cwd(), "public", "static", "images");

interface ImageData {
  name: string;
  data: string; // base64
}

interface PushBody {
  collection: "posts" | "projects";
  slug: string;
  frontmatter: FrontmatterData;
  body: string;
  images?: ImageData[];
  imageMapping?: Record<string, string>; // original path → new public path
}

export async function POST(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  let body: PushBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "无效的请求体" }, { status: 400 });
  }

  const { collection, slug, frontmatter, body: mdxBody, images, imageMapping } = body;

  if (!collection || !slug || !frontmatter || !mdxBody) {
    return NextResponse.json(
      { error: "缺少必填字段: collection, slug, frontmatter, body" },
      { status: 400 }
    );
  }

  if (collection !== "posts" && collection !== "projects") {
    return NextResponse.json(
      { error: "collection 必须是 posts 或 projects" },
      { status: 400 }
    );
  }

  // Upload images
  let imagesUploaded = 0;
  if (images && images.length > 0) {
    const folder = collection === "posts" ? "posts" : "projects";
    const imageDir = path.join(IMAGES_DIR, folder, slug);

    if (!fs.existsSync(imageDir)) {
      fs.mkdirSync(imageDir, { recursive: true });
    }

    for (const img of images) {
      const buffer = Buffer.from(img.data, "base64");
      const filename = img.name;
      const filePath = path.join(imageDir, filename);
      fs.writeFileSync(filePath, buffer);
      imagesUploaded++;
    }
  }

  // Update image paths in body if mapping provided
  let finalBody = mdxBody;
  if (imageMapping) {
    for (const [originalPath, newPath] of Object.entries(imageMapping)) {
      // Replace all occurrences of the original path with the new path
      finalBody = finalBody.split(originalPath).join(newPath);
    }
  }

  // Write MDX file
  writeMdxFile(collection, slug, frontmatter, finalBody);

  // Regenerate metadata index
  generateMetadataIndex();

  return NextResponse.json({
    success: true,
    slug,
    imagesUploaded,
    collection,
  });
}
