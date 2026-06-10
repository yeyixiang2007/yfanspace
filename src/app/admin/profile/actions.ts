"use server";

import { revalidatePath } from "next/cache";
import { writeProfile, type ProfileData, type HeatmapConfig } from "@/lib/admin/data";

/** Update profile from form data. */
export async function updateProfile(formData: FormData) {
  const name = formData.get("name") as string;
  const role = formData.get("role") as string;
  const university = formData.get("university") as string;
  const major = formData.get("major") as string;
  const bio = formData.get("bio") as string;
  const avatarLetter = formData.get("avatarLetter") as string;
  const focusAreasStr = formData.get("focusAreas") as string;
  const toolsStr = formData.get("tools") as string;
  const github = formData.get("socialLinks.github") as string;
  const email = formData.get("socialLinks.email") as string;
  const heatmapMode = formData.get("heatmap.mode") as string;
  const heatmapIntensity = formData.get("heatmap.intensity") as string;
  const heatmapGithubUsername = formData.get("heatmap.githubUsername") as string;

  if (!name) {
    return { error: "姓名为必填项" };
  }

  const focusAreas = focusAreasStr
    ? focusAreasStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((label) => {
          // Map labels to icons
          const iconMap: Record<string, string> = {
            全栈开发: "code-2",
            游戏开发: "gamepad-2",
            图形学: "palette",
            "Vibe Coding": "sparkles",
          };
          return { label, icon: iconMap[label] || "circle" };
        })
    : [];

  const tools = toolsStr
    ? toolsStr
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => {
          // Map tool names to colors
          const colorMap: Record<string, string> = {
            TypeScript: "amber",
            "React / Next.js": "cyan",
            Godot: "blue",
            Unity: "gray",
            "Three.js": "emerald",
            GLSL: "purple",
            Rust: "orange",
          };
          return { name, color: colorMap[name] || "gray" };
        })
    : [];

  const heatmap: HeatmapConfig = {
    mode: (heatmapMode as HeatmapConfig["mode"]) || "random",
    intensity: heatmapIntensity ? parseInt(heatmapIntensity, 10) / 100 : undefined,
    githubUsername: heatmapGithubUsername || undefined,
  };

  const data: ProfileData = {
    name,
    role: role || "",
    university: university || "",
    major: major || "",
    bio: bio || "",
    avatarLetter: avatarLetter || name.charAt(0),
    focusAreas,
    tools,
    socialLinks: {
      github: github || undefined,
      email: email || undefined,
    },
    heatmap,
  };

  writeProfile(data);
  revalidatePath("/admin/profile");
  revalidatePath("/");
  return { success: true };
}
