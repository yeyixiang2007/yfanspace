import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-muted">
        <span className="text-5xl font-bold text-foreground/10">?</span>
      </div>

      <h1 className="mt-8 text-4xl font-bold tracking-tight sm:text-5xl">404</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        页面不存在或已被移除
      </p>

      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Home className="h-4 w-4" />
          返回首页
        </Link>
        <Link
          href="/blog"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          博客
        </Link>
      </div>
    </main>
  );
}
