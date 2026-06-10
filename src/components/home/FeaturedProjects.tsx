import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProjects } from "@/lib/content";
import { ProjectCard } from "@/components/portfolio";

/** Show featured projects, sorted by date. */
export function FeaturedProjects() {
  const featured = getFeaturedProjects();

  if (featured.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" data-gsap="section">
      {/* Section header */}
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            精选项目
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            全栈开发、游戏开发与图形学的代表作品
          </p>
        </div>
        <Link
          href="/portfolio"
          className="hidden items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer sm:flex"
        >
          查看全部
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Project grid */}
      <div className="grid gap-6 sm:grid-cols-2">
        {featured.map((project, index) => (
          <ProjectCard key={project.slug} project={project} featured index={index} />
        ))}
      </div>

      {/* Mobile "view all" link */}
      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          查看全部项目
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
