import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getAllPosts, getAdjacentPosts } from "@/lib/content";
import { MdxContent } from "@/components/blog/MdxContent";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { TagList } from "@/components/blog";
import { JsonLd, articleJsonLd } from "@/components/seo/JsonLd";
import { GiscusComments } from "@/components/blog/GiscusComments";
import { ChevronLeft, Clock } from "lucide-react";

interface PostPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

/** Generate static paths for all published posts. */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

/** Generate per-post metadata for SEO. */
export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description ?? "",
      publishedTime: post.date,
      ...(post.updated && { modifiedTime: post.updated }),
      tags: post.tags,
      ...(post.cover && { images: [{ url: post.cover.src, alt: post.title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description ?? "",
      ...(post.cover && { images: [post.cover.src] }),
    },
  };
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function PostPage({ params, searchParams }: PostPageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";
  const post = getPostBySlug(slug, isPreview);

  if (!post) {
    notFound();
  }

  const { prev: prevPost, next: nextPost } = getAdjacentPosts(slug);

  // Posts data for related posts (server component needs plain data)
  const postsForRelated = getAllPosts().map((p) => ({
    title: p.title,
    slug: p.slug,
    date: p.date,
    tags: p.tags,
    description: p.description,
  }));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <JsonLd data={articleJsonLd(post)} />

      {/* Back link */}
      <Link
        href="/blog"
        className="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" />
        返回博客
      </Link>

      {/* Article header */}
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {post.title}
        </h1>

        {/* Meta: date + reading time */}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/30 sm:block" />
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime} 分钟阅读
          </span>
          {post.description && (
            <>
              <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/30 sm:block" />
              <span className="hidden sm:block">{post.description}</span>
            </>
          )}
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mt-4">
            <TagList tags={post.tags} />
          </div>
        )}
      </header>

      {/* Two-column layout: article + TOC sidebar */}
      <div className="lg:grid lg:grid-cols-[1fr_220px] lg:gap-10 xl:grid-cols-[1fr_260px]">
        {/* Main article column */}
        <div className="min-w-0">
          {/* Mobile TOC (collapsible) */}
          <TableOfContents toc={post.toc} variant="collapsible" />

          {/* MDX content */}
          <MdxContent body={post.body} />

          {/* Post footer: prev / next navigation */}
          <footer className="mt-16 border-t border-border pt-8">
            <nav className="grid gap-4 sm:grid-cols-2">
              {prevPost ? (
                <Link
                  href={prevPost.permalink}
                  className="group flex flex-col gap-1 rounded-xl border border-border/60 p-4 transition-all duration-200 hover:border-foreground/15 hover:bg-muted/50 cursor-pointer"
                >
                  <span className="text-xs text-muted-foreground">上一篇</span>
                  <span className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/80">
                    {prevPost.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
              {nextPost ? (
                <Link
                  href={nextPost.permalink}
                  className="group flex flex-col items-end gap-1 rounded-xl border border-border/60 p-4 transition-all duration-200 hover:border-foreground/15 hover:bg-muted/50 cursor-pointer sm:text-right"
                >
                  <span className="text-xs text-muted-foreground">下一篇</span>
                  <span className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/80">
                    {nextPost.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          </footer>

          {/* Related posts */}
          <RelatedPosts
            currentSlug={post.slug}
            currentTags={post.tags}
            posts={postsForRelated}
            max={3}
          />

          {/* Comments */}
          <GiscusComments />
        </div>

        {/* TOC: mobile (above article) + desktop (sidebar) */}
        <TableOfContents toc={post.toc} />
      </div>
    </main>
  );
}
