"use client";

import { useState, useEffect, useCallback } from "react";
import { List, ChevronDown } from "lucide-react";

interface TocEntry {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  toc: TocEntry[];
  /**
   * "sidebar" = desktop sticky sidebar (default, hidden on mobile)
   * "collapsible" = mobile collapsible section (hidden on desktop)
   */
  variant?: "sidebar" | "collapsible";
}

/**
 * Table of Contents with active heading highlighting via IntersectionObserver.
 * Render twice in the page: once as "collapsible" (mobile), once as "sidebar" (desktop).
 */
export function TableOfContents({ toc, variant = "sidebar" }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);

  // IntersectionObserver to track which heading is in view
  useEffect(() => {
    if (toc.length === 0) return;

    const headingElements = toc
      .map(({ id }) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];

    if (headingElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-80px 0px -75% 0px",
        threshold: 0,
      },
    );

    for (const el of headingElements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [toc]);

  const scrollToHeading = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setMobileOpen(false);
    }
  }, []);

  if (toc.length === 0) return null;

  const tocContent = (
    <nav aria-label="文章目录">
      <ul className="space-y-1 text-sm">
        {toc.map(({ id, text, level }) => (
          <li key={id}>
            <button
              onClick={() => scrollToHeading(id)}
              className={`
                w-full cursor-pointer rounded-md px-3 py-1.5 text-left transition-colors
                ${level === 3 ? "pl-6" : "pl-3"}
                ${
                  activeId === id
                    ? "bg-foreground/5 font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }
              `}
            >
              {text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  if (variant === "collapsible") {
    return (
      <div className="mb-8 lg:hidden">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex w-full items-center justify-between rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <List className="h-4 w-4" />
            目录
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              mobileOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {mobileOpen && (
          <div className="mt-2 rounded-lg border border-border bg-card p-3">
            {tocContent}
          </div>
        )}
      </div>
    );
  }

  // Desktop sidebar
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          目录
        </p>
        {tocContent}
      </div>
    </aside>
  );
}
