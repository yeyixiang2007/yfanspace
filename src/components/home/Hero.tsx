import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, Code2, Gamepad2, Palette, GraduationCap, Sparkles } from "lucide-react";
import { getContentStats } from "@/lib/content";
import { readProfile, generateHeatmapDataSync } from "@/lib/admin/data";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg role="img" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "code-2": Code2,
  "gamepad-2": Gamepad2,
  palette: Palette,
  sparkles: Sparkles,
};

const TOOL_COLOR_CLASSES: Record<string, string> = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  cyan: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  gray: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
};

const HEATMAP_SIZE = 8;

const HEATMAP_COLORS = [
  "bg-foreground/[0.04]",
  "bg-foreground/[0.12]",
  "bg-foreground/[0.25]",
  "bg-foreground/[0.45]",
];

export function Hero() {
  const stats = getContentStats();
  const profile = readProfile();
  const heatmap = generateHeatmapDataSync(profile.heatmap);

  return (
    <section className="relative -mt-[76px] flex min-h-dvh flex-col">
      {/* ── Cover image ── */}
      <div className="relative flex-1">
        <Image
          src="/hero-cover.jpg"
          alt=""
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      {/* ── Profile card — two-column layout ── */}
      <div className="relative z-10 mx-auto -mt-28 w-full max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-lg backdrop-blur-sm">
          <div className="grid lg:grid-cols-[1fr_auto]">
            {/* ── Left column: profile info ── */}
            <div className="p-6 sm:p-8" data-gsap="hero-card">
              {/* Avatar + Name row */}
              <div className="flex items-center gap-4" data-gsap-child>
                <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-teal-500 text-2xl font-bold text-white sm:text-3xl">
                    {profile.avatarLetter || profile.name.charAt(0)}
                  </div>
                  <span className="absolute right-0.5 bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-emerald-500" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {profile.name}
                    </h1>
                    {profile.role && (
                      <span className="rounded-md bg-foreground/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {profile.role}
                      </span>
                    )}
                  </div>
                  {profile.university && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <GraduationCap className="h-3 w-3" />
                      <span>{profile.university} · {profile.major}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bio */}
              {profile.bio && (
                <p className="mt-4 text-sm leading-relaxed text-foreground/80" data-gsap-child>
                  {profile.bio}
                </p>
              )}

              {/* Focus areas */}
              {profile.focusAreas.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3" data-gsap-child>
                  {profile.focusAreas.map((area) => {
                    const Icon = ICON_MAP[area.icon] || Code2;
                    return (
                      <div key={area.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{area.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tech stack */}
              {profile.tools.length > 0 && (
                <div className="mt-4" data-gsap-child>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.tools.map((tool) => (
                      <span
                        key={tool.name}
                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${TOOL_COLOR_CLASSES[tool.color] || TOOL_COLOR_CLASSES.gray}`}
                      >
                        {tool.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats + Actions */}
              <div className="mt-5 border-t border-border pt-5" data-gsap-child>
                {/* Stats */}
                <div className="flex gap-5 text-sm">
                  <div>
                    <span className="font-semibold text-foreground">{stats.projects}</span>{" "}
                    <span className="text-muted-foreground">项目</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">{stats.posts}</span>{" "}
                    <span className="text-muted-foreground">文章</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">{stats.featured}</span>{" "}
                    <span className="text-muted-foreground">精选</span>
                  </div>
                  {/* Social links — inline on mobile */}
                  <div className="ml-auto flex items-center gap-0.5">
                    {profile.socialLinks.github && (
                      <a
                        href={profile.socialLinks.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:text-foreground cursor-pointer"
                        aria-label="GitHub"
                      >
                        <GithubIcon className="h-4 w-4" />
                      </a>
                    )}
                    {profile.socialLinks.email && (
                      <a
                        href={`mailto:${profile.socialLinks.email}`}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:text-foreground cursor-pointer"
                        aria-label="Email"
                      >
                        <Mail className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Action buttons — full width on mobile */}
                <div className="mt-3 flex gap-2">
                  <Link
                    href="/portfolio"
                    className="group inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-all duration-200 hover:bg-blue-700 cursor-pointer sm:flex-none sm:justify-start"
                  >
                    查看作品
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/blog"
                    className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-secondary/50 cursor-pointer sm:flex-none sm:justify-start"
                  >
                    阅读博客
                  </Link>
                </div>
              </div>
            </div>

            {/* ── Right column: heatmap ── */}
            <div className="hidden w-80 border-l border-border bg-muted/30 p-6 lg:flex lg:flex-col">
              <p className="mb-3 text-xs font-medium text-muted-foreground">
                近期活动
              </p>
              <div className="flex flex-1 items-center justify-center">
                <div
                  className="grid w-[80%] gap-[3px]"
                  style={{
                    aspectRatio: "1",
                    gridTemplateColumns: `repeat(${HEATMAP_SIZE}, 1fr)`,
                    gridTemplateRows: `repeat(${HEATMAP_SIZE}, 1fr)`,
                  }}
                >
                  {heatmap.flatMap((row, ri) =>
                    row.map((level, ci) => (
                      <div
                        key={`${ri}-${ci}`}
                        className={`rounded-sm ${HEATMAP_COLORS[level]}`}
                      />
                    ))
                  )}
                </div>
              </div>
              {/* Legend */}
              <div className="mt-3 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
                <span>少</span>
                {HEATMAP_COLORS.map((cls, i) => (
                  <div key={i} className={`h-2.5 w-2.5 rounded-sm ${cls}`} />
                ))}
                <span>多</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
