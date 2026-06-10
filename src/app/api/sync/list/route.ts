import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/admin/auth";
import { readMetadataIndex } from "@/lib/admin/metadata";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  const index = readMetadataIndex();

  if (!index) {
    return NextResponse.json({
      posts: [],
      projects: [],
      generatedAt: null,
    });
  }

  return NextResponse.json(index);
}
