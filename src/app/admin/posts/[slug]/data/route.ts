import { NextResponse } from "next/server";
import { readMdxFile } from "@/lib/admin/fs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = readMdxFile("posts", slug);

  if (!post) {
    return NextResponse.json({ error: "文章不存在" }, { status: 404 });
  }

  return NextResponse.json({
    slug: post.slug,
    frontmatter: post.frontmatter,
    body: post.body,
  });
}
