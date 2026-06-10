import { posts, projects } from "#site/content";
import type { Post, Project } from "#site/content";
import { readMetadataIndex } from "@/lib/admin/metadata";

/* ── Metadata index (fast path for list queries) ── */

const metadataIndex = readMetadataIndex();

/* ── Post queries ── */

/** All published posts, sorted by date descending. Uses metadata index when available. */
export function getAllPosts(options?: { includeDraft?: boolean }): Post[] {
  const includeDraft = options?.includeDraft ?? false;

  if (metadataIndex) {
    const metas = metadataIndex.posts
      .filter((p) => includeDraft || !p.draft)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    // Map metadata back to full Velite Post objects for compatibility
    return metas
      .map((meta) => posts.find((p) => p.slug === meta.slug))
      .filter((p): p is Post => p !== undefined);
  }

  return posts
    .filter((p) => includeDraft || !p.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** Posts matching a specific tag. */
export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((p) => p.tags.includes(tag));
}

/** Posts in a specific series, ordered by seriesOrder then date. */
export function getPostsBySeries(series: string): Post[] {
  return getAllPosts()
    .filter((p) => p.series === series)
    .sort((a, b) => {
      const orderA = a.seriesOrder ?? Infinity;
      const orderB = b.seriesOrder ?? Infinity;
      if (orderA !== orderB) return orderA - orderB;
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    });
}

/** Get a post by slug, optionally including drafts. */
export function getPostBySlug(slug: string, includeDraft = false): Post | undefined {
  return getAllPosts({ includeDraft }).find((p) => p.slug === slug);
}

/** Previous / Next posts relative to a given slug. */
export function getAdjacentPosts(slug: string): { prev: Post | null; next: Post | null } {
  const sorted = getAllPosts();
  const index = sorted.findIndex((p) => p.slug === slug);
  return {
    prev: index < sorted.length - 1 ? sorted[index + 1] : null,
    next: index > 0 ? sorted[index - 1] : null,
  };
}

/* ── Project queries ── */

/** All projects, sorted: featured first, then by date descending. Uses metadata index when available. */
export function getAllProjects(): Project[] {
  if (metadataIndex) {
    const sorted = [...metadataIndex.projects].sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
    return sorted
      .map((meta) => projects.find((p) => p.slug === meta.slug))
      .filter((p): p is Project => p !== undefined);
  }

  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

/** Featured projects only. */
export function getFeaturedProjects(): Project[] {
  return getAllProjects().filter((p) => p.featured);
}

/** Projects filtered by category. */
export function getProjectsByCategory(category: string): Project[] {
  return getAllProjects().filter((p) => p.category === category);
}

/** Get a project by slug. */
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Previous / Next projects relative to a given slug. */
export function getAdjacentProjects(slug: string): { prev: Project | null; next: Project | null } {
  const sorted = getAllProjects();
  const index = sorted.findIndex((p) => p.slug === slug);
  return {
    prev: index < sorted.length - 1 ? sorted[index + 1] : null,
    next: index > 0 ? sorted[index - 1] : null,
  };
}

/** Category counts for the filter bar. */
export function getCategoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const project of projects) {
    counts[project.category] = (counts[project.category] ?? 0) + 1;
  }
  return counts;
}

/* ── Tag queries ── */

/** All unique tags from published posts with counts, sorted alphabetically. */
export function getAllTags(): { tag: string; count: number }[] {
  const tagMap = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag));
}

/* ── Series queries ── */

/** All unique series names. */
export function getAllSeries(): string[] {
  const seriesSet = new Set<string>();
  for (const post of getAllPosts()) {
    if (post.series) seriesSet.add(post.series);
  }
  return Array.from(seriesSet).sort();
}

/* ── Stats ── */

/** Content statistics for the site. */
export function getContentStats(): { posts: number; projects: number; featured: number } {
  return {
    posts: getAllPosts().length,
    projects: projects.length,
    featured: projects.filter((p) => p.featured).length,
  };
}
