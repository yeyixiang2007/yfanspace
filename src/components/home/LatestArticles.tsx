import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllPosts } from "@/lib/content";
import { PostCard } from "@/components/blog";

/** Show the 3 most recent non-draft posts. */
export function LatestArticles() {
  const latestPosts = getAllPosts().slice(0, 3);

  if (latestPosts.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" data-gsap="section">
      {/* Section header */}
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            最新文章
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            分享全栈开发、游戏开发与图形学的思考和实践
          </p>
        </div>
        <Link
          href="/blog"
          className="hidden items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer sm:flex"
        >
          查看全部
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Post grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {latestPosts.map((post, index) => (
          <PostCard key={post.slug} post={post} index={index} />
        ))}
      </div>

      {/* Mobile "view all" link */}
      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          查看全部文章
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
