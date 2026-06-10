import {
  GraduationCap,
  Briefcase,
  Code2,
  Trophy,
  Gamepad2,
  Palette,
  Star,
  Rocket,
  BookOpen,
  Circle,
} from "lucide-react";
import { listTimeline, type TimelineEntry } from "@/lib/admin/data";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "graduation-cap": GraduationCap,
  briefcase: Briefcase,
  "code-2": Code2,
  trophy: Trophy,
  "gamepad-2": Gamepad2,
  palette: Palette,
  star: Star,
  rocket: Rocket,
  "book-open": BookOpen,
  circle: Circle,
};

const CATEGORY_COLORS: Record<string, string> = {
  education: "border-blue-500 text-blue-600 dark:text-blue-400",
  work: "border-emerald-500 text-emerald-600 dark:text-emerald-400",
  project: "border-purple-500 text-purple-600 dark:text-purple-400",
  award: "border-amber-500 text-amber-600 dark:text-amber-400",
};

const CATEGORY_BADGE_COLORS: Record<string, string> = {
  education: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  work: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  project: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  award: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
};

const CATEGORY_LABELS: Record<string, string> = {
  education: "教育",
  work: "工作",
  project: "项目",
  award: "奖项",
};

function formatDate(dateStr: string): string {
  const [year, month] = dateStr.split("-");
  const monthNames = [
    "1月", "2月", "3月", "4月", "5月", "6月",
    "7月", "8月", "9月", "10月", "11月", "12月",
  ];
  return `${year}年${monthNames[parseInt(month, 10) - 1]}`;
}

export function Timeline() {
  const entries = listTimeline();

  if (entries.length === 0) return null;

  return (
    <section className="py-16" data-gsap="section">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          经历时间线
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          我的学习与成长历程
        </p>

        <div className="relative mt-8 ml-3 md:ml-4">
          {/* Vertical line — centered on the icon (36px mobile / 44px desktop) */}
          <div className="absolute left-[18px] top-2 bottom-2 w-px bg-border md:left-[22px]" />

          <div className="space-y-6">
            {entries.map((entry) => (
              <TimelineItem key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineItem({ entry }: { entry: TimelineEntry }) {
  const Icon = ICON_MAP[entry.icon] || Circle;
  const colorClass = CATEGORY_COLORS[entry.category] || CATEGORY_COLORS.project;
  const badgeColor = CATEGORY_BADGE_COLORS[entry.category] || CATEGORY_BADGE_COLORS.project;

  return (
    <div className="relative flex gap-4">
      {/* Icon dot — opaque background to cover the vertical line */}
      <div
        className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 bg-background ${colorClass} md:h-11 md:w-11`}
      >
        <Icon className="h-4 w-4 md:h-5 md:w-5" />
      </div>

      {/* Content card */}
      <div className="flex-1 rounded-xl border border-border/60 bg-card p-4 shadow-sm transition-colors hover:border-border md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {formatDate(entry.date)}
          </span>
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${badgeColor}`}
          >
            {CATEGORY_LABELS[entry.category] || entry.category}
          </span>
        </div>
        <h3 className="mt-1.5 text-sm font-semibold text-foreground">
          {entry.title}
        </h3>
        {entry.description && (
          <p className="mt-1 text-sm leading-relaxed text-foreground/70">
            {entry.description}
          </p>
        )}
      </div>
    </div>
  );
}
