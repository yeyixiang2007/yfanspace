"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const CATEGORIES = [
  { key: "all", label: "全部" },
  { key: "game", label: "游戏" },
  { key: "tech-art", label: "技术美术" },
  { key: "interactive", label: "交互" },
  { key: "other", label: "其他" },
] as const;

interface CategoryFilterProps {
  counts: Record<string, number>;
}

export function CategoryFilter({ counts }: CategoryFilterProps) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";

  return (
    <nav aria-label="分类筛选" className="flex flex-wrap items-center gap-1">
      {CATEGORIES.map(({ key, label }) => {
        const isActive = activeCategory === key;
        const count = key === "all" ? undefined : counts[key];

        // "全部" links to /portfolio, others to /portfolio?category=xxx
        const href = key === "all" ? "/portfolio" : `/portfolio?category=${key}`;

        return (
          <Link
            key={key}
            href={href}
            className={`
              relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium
              transition-all duration-200 cursor-pointer
              ${
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }
            `}
          >
            {label}
            {count !== undefined && (
              <span className="text-xs tabular-nums opacity-50">{count}</span>
            )}
            {/* Active indicator — bottom underline */}
            {isActive && (
              <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-foreground" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
