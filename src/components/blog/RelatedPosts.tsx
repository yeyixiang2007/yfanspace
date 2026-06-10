import Link from "next/link";

interface RelatedPost {
  title: string;
  slug: string;
  date: string;
  tags: string[];
  description?: string;
}

interface RelatedPostsProps {
  currentSlug: string;
  currentTags: string[];
  posts: RelatedPost[];
  max?: number;
}

/**
 * Find posts sharing the most tags with the current post.
 * Returns up to `max` posts sorted by tag overlap (then by date).
 */
function findRelatedPosts(
  currentSlug: string,
  currentTags: string[],
  posts: RelatedPost[],
  max: number,
): RelatedPost[] {
  if (currentTags.length === 0) {
    // No tags — fall back to most recent posts
    return posts
      .filter((p) => p.slug !== currentSlug)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, max);
  }

  const scored = posts
    .filter((p) => p.slug !== currentSlug)
    .map((post) => {
      const overlap = post.tags.filter((t) => currentTags.includes(t)).length;
      return { post, overlap };
    })
    .filter((s) => s.overlap > 0)
    .sort((a, b) => {
      // Sort by tag overlap descending, then by date descending
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return new Date(b.post.date).getTime() - new Date(a.post.date).getTime();
    });

  return scored.slice(0, max).map((s) => s.post);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function RelatedPosts({
  currentSlug,
  currentTags,
  posts,
  max = 3,
}: RelatedPostsProps) {
  const related = findRelatedPosts(currentSlug, currentTags, posts, max);

  if (related.length === 0) return null;

  return (
    <section className="mt-16 border-t border-border pt-8">
      <h2 className="mb-6 text-lg font-semibold tracking-tight">相关文章</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col gap-2 rounded-xl border border-border/60 p-4 transition-all duration-200 hover:border-foreground/15 hover:bg-muted/50 cursor-pointer"
          >
            <h3 className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/80 line-clamp-2">
              {post.title}
            </h3>
            {post.description && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {post.description}
              </p>
            )}
            <div className="mt-auto flex items-center gap-2 pt-2">
              <time
                dateTime={post.date}
                className="text-xs text-muted-foreground"
              >
                {formatDate(post.date)}
              </time>
              {post.tags.length > 0 && (
                <span className="text-xs text-muted-foreground/50">·</span>
              )}
              {post.tags.slice(0, 2).map((tag) => (
                <span key={tag} className="text-xs text-muted-foreground/70">
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
