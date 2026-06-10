import type { Metadata } from "next";
import { Suspense } from "react";
import { getAllProjects, getCategoryCounts, getProjectsByCategory } from "@/lib/content";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { CategoryFilter } from "@/components/portfolio/CategoryFilter";
import { Pagination } from "@/components/blog/Pagination";

const PROJECTS_PER_PAGE = 9;

export const metadata: Metadata = {
  title: "作品集",
  description: "游戏开发、技术美术与创意编程作品展示",
};

interface PortfolioPageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const { category: categoryParam, page: pageParam } = await searchParams;
  const activeCategory = categoryParam ?? "all";
  const currentPage = Math.max(1, Number(pageParam) || 1);

  const allProjects = getAllProjects();
  const filteredProjects =
    activeCategory === "all"
      ? allProjects
      : getProjectsByCategory(activeCategory);

  // Split into featured and regular
  const featuredProjects = filteredProjects.filter((p) => p.featured);
  const regularProjects = filteredProjects.filter((p) => !p.featured);

  // Pagination on regular projects only (featured always show)
  const totalPages = Math.ceil(regularProjects.length / PROJECTS_PER_PAGE);
  const paginatedRegular = regularProjects.slice(
    (currentPage - 1) * PROJECTS_PER_PAGE,
    currentPage * PROJECTS_PER_PAGE
  );

  const categoryCounts = getCategoryCounts();

  // Build base path with category param for pagination links
  const basePath = activeCategory === "all"
    ? "/portfolio"
    : `/portfolio?category=${encodeURIComponent(activeCategory)}`;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">作品集</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          游戏开发、技术美术与创意编程作品展示
        </p>
      </header>

      {/* Category filter */}
      <div className="mb-10">
        <Suspense fallback={null}>
          <CategoryFilter counts={categoryCounts} />
        </Suspense>
      </div>

      {filteredProjects.length === 0 ? (
        /* Empty state */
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
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
              <path d="M13 5v2" />
              <path d="M13 17v2" />
              <path d="M13 11v2" />
            </svg>
          </div>
          <p className="text-lg font-medium text-foreground">暂无作品</p>
          <p className="text-sm text-muted-foreground">
            该分类下还没有任何作品，请稍后再来。
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured projects — horizontal card layout */}
          {featuredProjects.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2">
              {featuredProjects.map((project, index) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  featured
                  index={index}
                />
              ))}
            </div>
          )}

          {/* Regular projects — 3-column grid */}
          {paginatedRegular.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedRegular.map((project, index) => (
                <ProjectCard key={project.slug} project={project} index={index} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath={basePath}
            />
          )}
        </div>
      )}
    </main>
  );
}
