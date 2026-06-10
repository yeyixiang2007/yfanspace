import { NextResponse } from "next/server";
import { readMetadataIndex } from "@/lib/admin/metadata";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";

  if (query.length < 1) {
    return NextResponse.json({ results: [] });
  }

  const index = readMetadataIndex();
  if (!index) {
    return NextResponse.json({ results: [] });
  }

  // Search posts
  const postResults = index.posts
    .filter((p) => !p.draft)
    .filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    )
    .map((p) => ({
      type: "post" as const,
      slug: p.slug,
      title: p.title,
      description: p.description,
      date: p.date,
      permalink: p.permalink,
      tags: p.tags,
    }));

  // Search projects
  const projectResults = index.projects
    .filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    )
    .map((p) => ({
      type: "project" as const,
      slug: p.slug,
      title: p.title,
      description: p.description,
      date: p.date,
      permalink: p.permalink,
      tags: p.tags,
    }));

  // Combine and sort by date descending
  const results = [...postResults, ...projectResults].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return NextResponse.json({ results });
}
