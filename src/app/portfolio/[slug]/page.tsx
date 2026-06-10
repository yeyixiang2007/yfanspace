import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjectBySlug, getAllProjects, getAdjacentProjects } from "@/lib/content";
import { MdxContent } from "@/components/blog/MdxContent";
import { DynamicProjectShowcase } from "@/components/portfolio/DynamicProjectShowcase";
import { JsonLd, projectJsonLd } from "@/components/seo/JsonLd";
import {
  ChevronLeft,
  Play,
  Download,
  ExternalLink,
  Calendar,
} from "lucide-react";

/** Custom GitHub icon (lucide-react doesn't ship one). */
function GithubIcon({ className }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/* ── Display label maps ── */

const CATEGORY_LABELS: Record<string, string> = {
  game: "游戏",
  "tech-art": "技术美术",
  interactive: "交互",
  other: "其他",
};

const ENGINE_LABELS: Record<string, string> = {
  godot: "Godot",
  unity: "Unity",
  unreal: "Unreal",
  web: "Web",
  other: "其他",
};

/* ── External link definitions ── */

const LINK_DEFS = [
  { key: "github", icon: GithubIcon, label: "GitHub" },
  { key: "play", icon: Play, label: "在线试玩" },
  { key: "download", icon: Download, label: "下载" },
  { key: "bilibili", icon: ExternalLink, label: "Bilibili" },
] as const;

/* ── Page ── */

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

/** Generate static paths for all projects. */
export function generateStaticParams() {
  return getAllProjects().map((project) => ({ slug: project.slug }));
}

/** Generate per-project metadata for SEO. */
export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.description,
    openGraph: {
      type: "website",
      title: project.title,
      description: project.description,
      ...(project.cover && { images: [{ url: project.cover.src, alt: project.title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
      ...(project.cover && { images: [project.cover.src] }),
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

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { prev: prevProject, next: nextProject } = getAdjacentProjects(slug);

  // Active external links
  const activeLinks = LINK_DEFS.filter(
    (def) => project.links?.[def.key as keyof typeof project.links]
  );

  return (
    <main className="-mt-[76px] flex-1">
      <JsonLd data={projectJsonLd(project)} />

      {/* ── Full-width cover hero ── */}
      {project.cover ? (
        <div className="relative w-full" style={{ aspectRatio: "21/9" }}>
          <Image
            src={project.cover}
            alt={project.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Gradient fade to background */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>
      ) : (
        /* No-cover hero — gradient placeholder */
        <div
          className="relative flex w-full items-center justify-center bg-gradient-to-br from-muted via-muted to-accent"
          style={{ aspectRatio: "21/9" }}
        >
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-foreground/[0.03]" />
          <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-foreground/[0.04]" />
          <span className="relative text-8xl font-bold text-foreground/[0.06] select-none">
            {project.title.charAt(0)}
          </span>
        </div>
      )}

      {/* ── Content area ── */}
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-10">
          {/* Back button + Badges row */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              返回作品集
            </Link>
            <span className="h-4 w-px bg-border" />
            <span className="inline-flex items-center rounded-md bg-foreground/[0.06] px-2.5 py-1 text-xs font-medium text-foreground/80">
              {CATEGORY_LABELS[project.category] ?? project.category}
            </span>
            {project.engine && (
              <span className="inline-flex items-center rounded-md bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                {ENGINE_LABELS[project.engine] ?? project.engine}
              </span>
            )}
            {project.featured && (
              <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                精选
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {project.title}
          </h1>

          {/* Description */}
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            {project.description}
          </p>

          {/* Meta: date + tags */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={project.date}>
                {formatDate(project.date)}
              </time>
            </span>
            {project.tags.length > 0 && (
              <>
                <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/30 sm:block" />
                <span className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
              </>
            )}
          </div>

          {/* External links */}
          {activeLinks.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {activeLinks.map(({ key, icon: Icon, label }) => (
                <a
                  key={key}
                  href={project.links[key as keyof typeof project.links]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-all duration-200 hover:border-foreground/20 hover:bg-secondary/50 cursor-pointer"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {label}
                </a>
              ))}
            </div>
          )}
        </header>

        {/* ── Dynamic project showcase (loaded per-slug if configured) ── */}
        <DynamicProjectShowcase slug={project.slug} />

        {/* ── MDX body ── */}
        <div className="pb-16">
          <MdxContent body={project.body} />
        </div>

        {/* ── Prev / Next navigation ── */}
        <footer className="border-t border-border pt-8 pb-16">
          <nav className="grid gap-4 sm:grid-cols-2">
            {prevProject ? (
              <Link
                href={prevProject.permalink}
                className="group flex flex-col gap-1 rounded-xl border border-border/60 p-4 transition-all duration-200 hover:border-foreground/15 hover:bg-muted/50 cursor-pointer"
              >
                <span className="text-xs text-muted-foreground">
                  上一个项目
                </span>
                <span className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/80">
                  {prevProject.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
            {nextProject ? (
              <Link
                href={nextProject.permalink}
                className="group flex flex-col items-end gap-1 rounded-xl border border-border/60 p-4 transition-all duration-200 hover:border-foreground/15 hover:bg-muted/50 cursor-pointer sm:text-right"
              >
                <span className="text-xs text-muted-foreground">
                  下一个项目
                </span>
                <span className="text-sm font-medium text-foreground transition-colors group-hover:text-foreground/80">
                  {nextProject.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </footer>
      </div>
    </main>
  );
}
