"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const GISCUS_CONFIG = {
  repo: "yeyixiang2007/yfanspace" as `${string}/${string}`,
  repoId: "", // Fill in from https://giscus.app
  category: "Announcements",
  categoryId: "", // Fill in from https://giscus.app
  mapping: "pathname" as const,
  strict: "0" as const,
  reactionsEnabled: "1" as const,
  emitMetadata: "0" as const,
  inputPosition: "top" as const,
};

export function GiscusComments() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!containerRef.current) return;

    // Skip if repoId is not configured
    if (!GISCUS_CONFIG.repoId) return;

    // Remove existing giscus iframe if any
    const existing = containerRef.current.querySelector(".giscus");
    if (existing) existing.remove();

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.setAttribute("data-repo", GISCUS_CONFIG.repo);
    script.setAttribute("data-repo-id", GISCUS_CONFIG.repoId);
    script.setAttribute("data-category", GISCUS_CONFIG.category);
    script.setAttribute("data-category-id", GISCUS_CONFIG.categoryId);
    script.setAttribute("data-mapping", GISCUS_CONFIG.mapping);
    script.setAttribute("data-strict", GISCUS_CONFIG.strict);
    script.setAttribute("data-reactions-enabled", GISCUS_CONFIG.reactionsEnabled);
    script.setAttribute("data-emit-metadata", GISCUS_CONFIG.emitMetadata);
    script.setAttribute("data-input-position", GISCUS_CONFIG.inputPosition);
    script.setAttribute("data-theme", resolvedTheme === "dark" ? "dark" : "light");
    script.setAttribute("data-lang", "zh-CN");
    script.setAttribute("crossorigin", "anonymous");
    script.async = true;

    containerRef.current.appendChild(script);
  }, [resolvedTheme]);

  // Don't render if not configured
  if (!GISCUS_CONFIG.repoId) return null;

  return (
    <div className="mt-16 border-t border-border pt-8">
      <h2 className="mb-6 text-lg font-semibold text-foreground">评论</h2>
      <div ref={containerRef} />
    </div>
  );
}
