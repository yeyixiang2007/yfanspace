import { NextResponse } from "next/server";
import { requireApiKey } from "@/lib/admin/auth";

export async function GET(request: Request) {
  const authError = requireApiKey(request);
  if (authError) return authError;

  return NextResponse.json({
    ok: true,
    version: "1.0.0",
    name: "yfanspace-sync",
  });
}
