"use server";

import { revalidatePath } from "next/cache";
import {
  addTimelineEntry,
  updateTimelineEntry,
  deleteTimelineEntry,
} from "@/lib/admin/data";

/** Create a new timeline entry from form data. */
export async function createTimelineEntry(formData: FormData) {
  const date = formData.get("date") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const icon = formData.get("icon") as string;
  const category = formData.get("category") as string;

  if (!date || !title) {
    return { error: "日期和标题为必填项" };
  }

  addTimelineEntry({
    date,
    title,
    description: description || "",
    icon: icon || "circle",
    category: (category as "education" | "work" | "project" | "award") || "project",
  });

  revalidatePath("/admin/timeline");
  revalidatePath("/");
  return { success: true };
}

/** Update an existing timeline entry. */
export async function updateEntry(id: string, formData: FormData) {
  const date = formData.get("date") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const icon = formData.get("icon") as string;
  const category = formData.get("category") as string;

  if (!date || !title) {
    return { error: "日期和标题为必填项" };
  }

  const updated = updateTimelineEntry(id, {
    date,
    title,
    description: description || "",
    icon: icon || "circle",
    category: (category as "education" | "work" | "project" | "award") || "project",
  });

  if (!updated) return { error: "条目不存在" };

  revalidatePath("/admin/timeline");
  revalidatePath("/");
  return { success: true };
}

/** Delete a timeline entry. */
export async function removeTimelineEntry(id: string) {
  const deleted = deleteTimelineEntry(id);
  if (!deleted) return { error: "条目不存在" };
  revalidatePath("/admin/timeline");
  revalidatePath("/");
  return { success: true };
}
