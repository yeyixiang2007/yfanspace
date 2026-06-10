"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Play, Download, ExternalLink } from "lucide-react";
import type { Project } from "#site/content";

/* ── Custom GitHub icon (lucide-react doesn't ship one) ── */

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/* ── Category / Engine display maps ── */

const CATEGORY_LABELS: Record<Project["category"], string> = {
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

/* ── External link config ── */

interface LinkDef {
  key: keyof Project["links"];
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

const LINK_DEFS: LinkDef[] = [
  { key: "github", icon: GithubIcon, label: "GitHub" },
  { key: "play", icon: Play, label: "在线试玩" },
  { key: "download", icon: Download, label: "下载" },
  { key: "bilibili", icon: ExternalLink, label: "Bilibili" },
];

/* ── Component ── */

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
  /** Index for stagger animation (0-based). */
  index?: number;
}

export function ProjectCard({ project, featured = false, index = 0 }: ProjectCardProps) {
  const activeLinks = LINK_DEFS.filter(
    (def) => project.links?.[def.key]
  );

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      custom={index}
      className="h-full"
    >
    <article
      className={`relative group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-foreground/15 ${
        featured ? "sm:col-span-2 sm:flex-row" : ""
      }`}
    >
      {/* Cover image */}
      <div
        className={`relative overflow-hidden ${
          featured
            ? "aspect-[16/10] sm:aspect-auto sm:w-1/2"
            : "aspect-[16/10] w-full"
        }`}
      >
        {project.cover ? (
          <Image
            src={project.cover}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes={
              featured
                ? "(max-width: 640px) 100vw, 50vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            }
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted via-muted to-accent">
            {/* Decorative circles */}
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-foreground/[0.03]" />
            <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-foreground/[0.04]" />
            <span className="relative text-4xl font-bold text-foreground/10 select-none">
              {project.title.charAt(0)}
            </span>
          </div>
        )}
        {/* Hover gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        {/* Badges row: category + engine */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-foreground/[0.06] px-2 py-0.5 text-xs font-medium text-foreground/80">
            {CATEGORY_LABELS[project.category]}
          </span>
          {project.engine && (
            <span className="inline-flex items-center rounded-md bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-600 dark:text-blue-400">
              {ENGINE_LABELS[project.engine] ?? project.engine}
            </span>
          )}
          {project.featured && (
            <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
              精选
            </span>
          )}
        </div>

        {/* Title */}
        <h2
          className={`relative font-semibold leading-snug tracking-tight text-card-foreground transition-colors duration-200 group-hover:text-foreground ${
            featured
              ? "line-clamp-2 text-xl sm:text-2xl"
              : "line-clamp-2 text-lg sm:text-xl"
          }`}
        >
          <Link
            href={project.permalink}
            className="cursor-pointer after:absolute after:inset-0 after:content-['']"
            tabIndex={-1}
          >
            {project.title}
          </Link>
        </h2>

        {/* Description */}
        {project.description && (
          <p
            className={`text-sm leading-relaxed text-muted-foreground ${
              featured ? "line-clamp-3" : "line-clamp-2"
            }`}
          >
            {project.description}
          </p>
        )}

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, featured ? 6 : 4).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-accent-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Spacer to push links to bottom */}
        <div className="flex-1" />

        {/* External links */}
        {activeLinks.length > 0 && (
          <div className="relative z-10 flex items-center gap-1 pt-1">
            {activeLinks.map(({ key, icon: Icon, label }) => (
              <a
                key={key}
                href={project.links[key]}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:text-foreground cursor-pointer"
                aria-label={label}
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
    </motion.div>
  );
}
