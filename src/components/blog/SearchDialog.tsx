"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, FileText, FolderKanban, Clock } from "lucide-react";

interface SearchResult {
  type: "post" | "project";
  slug: string;
  title: string;
  description: string;
  date: string;
  permalink: string;
  tags: string[];
}

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchDialog({ isOpen, onClose }: SearchDialogProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Search function
  const search = useCallback(async (q: string) => {
    if (q.trim().length < 1) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/search?q=" + encodeURIComponent(q));
      if (res.ok) {
        const data = await res.json();
        setResults(data.results ?? []);
        setSelectedIndex(0);
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => search(query), 200);
    return () => clearTimeout(timer);
  }, [query, search]);

  // Keyboard navigation
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      router.push(results[selectedIndex].permalink);
      onClose();
    }
  }

  function handleSelect(result: SearchResult) {
    router.push(result.permalink);
    onClose();
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center bg-black/60 pt-[15vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索文章和项目..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[50vh] overflow-y-auto p-2">
          {loading && (
            <p className="py-6 text-center text-sm text-muted-foreground">搜索中...</p>
          )}

          {!loading && query.trim().length > 0 && results.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">未找到相关结果</p>
          )}

          {!loading && results.length > 0 && (
            <ul className="space-y-1">
              {results.map((result, i) => (
                <li key={`${result.type}-${result.slug}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(result)}
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      i === selectedIndex
                        ? "bg-secondary text-foreground"
                        : "text-foreground/80 hover:bg-secondary/50"
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {result.type === "post" ? (
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <FolderKanban className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{result.title}</p>
                      {result.description && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {result.description}
                        </p>
                      )}
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{result.date}</span>
                        {result.tags.length > 0 && (
                          <>
                            <span>·</span>
                            <span>{result.tags.slice(0, 3).join(" · ")}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {!loading && query.trim().length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              输入关键词搜索文章和项目
            </p>
          )}
        </div>

        {/* Footer hint */}
        <div className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">
          <span className="mr-3">↑↓ 导航</span>
          <span className="mr-3">↵ 打开</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}
