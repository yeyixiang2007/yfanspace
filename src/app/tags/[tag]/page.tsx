import type { Metadata } from "next";
import { getAllPosts, getAllTags, getPostsByTag } from "@/lib/content";
import { PostCard, TagList } from "@/components/blog";

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag: encodeURIComponent(tag) }));
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);
  return {
    title: `标签：${decodedTag}`,
    description: `所有关于「${decodedTag}」的博客文章`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const decodedTag = decodeURIComponent(tag);

  const taggedPosts = getPostsByTag(decodedTag);
  const sortedTags = getAllTags().map((t) => t.tag);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          标签：{decodedTag}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {taggedPosts.length > 0
            ? `共 ${taggedPosts.length} 篇文章`
            : "该标签下暂无文章"}
        </p>
      </header>

      {/* Tag filter bar */}
      <div className="mb-10">
        <TagList tags={sortedTags} activeTag={decodedTag} />
      </div>

      {taggedPosts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-muted-foreground"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </div>
          <p className="text-lg font-medium text-foreground">
            暂无文章
          </p>
          <p className="text-sm text-muted-foreground">
            标签「{decodedTag}」下还没有文章。
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {taggedPosts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
