"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, {
    error: null as string | null,
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-xl font-bold">
            Y
          </div>
          <h1 className="text-xl font-semibold text-foreground">yfanspace Admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">请输入管理密码</p>
        </div>

        {/* Login form */}
        <form action={formAction} className="space-y-4">
          <div>
            <input
              type="password"
              name="password"
              placeholder="管理密码"
              autoFocus
              required
              className="h-11 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {state.error && <p className="text-sm text-destructive">{state.error}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="h-11 w-full rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {isPending ? "登录中..." : "登录"}
          </button>
        </form>
      </div>
    </div>
  );
}
