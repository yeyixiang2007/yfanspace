import { NextResponse } from "next/server";
import { readMdxFile } from "@/lib/admin/fs";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = readMdxFile("projects", slug);

  if (!project) {
    return NextResponse.json({ error: "项目不存在" }, { status: 404 });
  }

  return NextResponse.json({
    slug: project.slug,
    frontmatter: project.frontmatter,
    body: project.body,
  });
}
