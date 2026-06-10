"use client";

import { useState } from "react";
import { Trash2, Copy, Check, ExternalLink } from "lucide-react";
import { ConfirmDialog } from "./ConfirmDialog";

interface ImageEntry {
  name: string;
  path: string;
  size: number;
  mtime: number;
}

interface ImageGalleryProps {
  images: ImageEntry[];
  onDelete: (path: string) => Promise<void>;
  onSelect?: (path: string) => void;
  selectable?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ImageGallery({
  images,
  onDelete,
  onSelect,
  selectable = false,
}: ImageGalleryProps) {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ImageEntry | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleCopy(path: string) {
    await navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    await onDelete(deleteTarget.path);
    setDeleteTarget(null);
    setIsDeleting(false);
  }

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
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
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
        </div>
        <p className="text-sm text-muted-foreground">暂无图片</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {images.map((img) => (
          <div
            key={img.path}
            className={`group relative overflow-hidden rounded-xl border border-border/60 bg-card transition-all duration-200 hover:border-foreground/20 hover:shadow-md ${
              selectable ? "cursor-pointer" : ""
            }`}
            onClick={selectable ? () => onSelect?.(img.path) : undefined}
          >
            {/* Thumbnail */}
            <div className="relative aspect-video overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.path}
                alt={img.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              {/* Hover overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy(img.path);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white transition-colors hover:bg-white/30 cursor-pointer"
                  title="复制路径"
                >
                  {copiedPath === img.path ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <a
                  href={img.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white transition-colors hover:bg-white/30 cursor-pointer"
                  title="新窗口打开"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(img);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/60 text-white transition-colors hover:bg-red-500/80 cursor-pointer"
                  title="删除"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Info */}
            <div className="p-3">
              <p className="truncate text-xs font-medium text-foreground" title={img.name}>
                {img.name}
              </p>
              <p className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                <span>{formatSize(img.size)}</span>
                <span>·</span>
                <span>{formatDate(img.mtime)}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          title="确认删除"
          message={`确定要删除图片 "${deleteTarget.name}" 吗？此操作不可撤销。`}
          confirmLabel="删除"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={isDeleting}
          destructive
        />
      )}
    </>
  );
}
