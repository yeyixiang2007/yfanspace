import type { Metadata } from "next";
import { getAllPosts, getAllTags } from "@/lib/content";
import { PostCard, TagList, Pagination } from "@/components/blog";

const POSTS_PER_PAGE = 10;

export const metadata: Metadata = {
  title: "博客",
  description: "技术博客 — 分享游戏开发、技术美术与前端工程的思考和实践",
};

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { page: pageParam } = await searchParams;
  const currentPage = Math.max(1, Number(pageParam) || 1);

  const publishedPosts = getAllPosts();
  const allTags = getAllTags();
  const sortedTags = allTags.map((t) => t.tag);

  // Pagination
  const totalPages = Math.ceil(publishedPosts.length / POSTS_PER_PAGE);
  const paginatedPosts = publishedPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">博客</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          分享游戏开发、技术美术与前端工程的思考和实践
        </p>
      </header>

      {/* Tag filter bar */}
      {sortedTags.length > 0 && (
        <div className="mb-10">
          <TagList tags={sortedTags} />
        </div>
      )}

      {publishedPosts.length === 0 ? (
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
            还没有发布任何博客文章，请稍后再来。
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedPosts.map((post, index) => (
              <PostCard key={post.slug} post={post} index={index} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </>
      )}
    </main>
  );
}
