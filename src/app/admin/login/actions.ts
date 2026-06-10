"use server";

import { verifyPassword, setSessionCookie } from "@/lib/admin/auth";
import { redirect } from "next/navigation";

export async function loginAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const password = formData.get("password") as string;
  if (!password) return { error: "请输入密码" };

  if (!verifyPassword(password)) {
    return { error: "密码错误" };
  }

  await setSessionCookie();
  redirect("/admin");
}
