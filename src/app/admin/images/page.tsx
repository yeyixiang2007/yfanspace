"use client";

import { useState, useEffect, useCallback } from "react";
import { Upload, FolderOpen } from "lucide-react";
import { ImageGallery } from "@/components/admin/ImageGallery";
import {
  listImages,
  uploadImage,
  deleteImage,
  type ImageEntry,
} from "./actions";

const FOLDERS = [
  { value: "", label: "全部" },
  { value: "posts", label: "文章" },
  { value: "projects", label: "项目" },
  { value: "misc", label: "其他" },
];

export default function ImagesPage() {
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadImages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listImages(filter || undefined);
      setImages(data);
    } catch {
      // ignore
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  async function handleUpload(files: FileList | File[]) {
    setIsUploading(true);
    setStatus(null);

    const fileArray = Array.from(files);
    let successCount = 0;
    let errorCount = 0;

    for (const file of fileArray) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", filter || "misc");
      const result = await uploadImage(formData);
      if (result.path) {
        successCount++;
      } else {
        errorCount++;
      }
    }

    if (successCount > 0) {
      setStatus({
        type: "success",
        message: `成功上传 ${successCount} 张图片${errorCount > 0 ? `，${errorCount} 张失败` : ""}`,
      });
      await loadImages();
    } else if (errorCount > 0) {
      setStatus({ type: "error", message: "上传失败" });
    }

    setIsUploading(false);
  }

  async function handleDelete(path: string) {
    await deleteImage(path);
    await loadImages();
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length > 0) {
      handleUpload(e.dataTransfer.files);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">图片管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            上传和管理博客、项目中使用的图片
          </p>
        </div>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90">
          <Upload className="h-4 w-4" />
          {isUploading ? "上传中..." : "上传图片"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={isUploading}
            onChange={(e) => {
              if (e.target.files) handleUpload(e.target.files);
            }}
          />
        </label>
      </div>

      {/* Filter tabs */}
      <div className="mt-6 flex items-center gap-2">
        {FOLDERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer ${
              filter === f.value
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {f.value && <FolderOpen className="h-3.5 w-3.5" />}
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          {images.length} 张图片
        </span>
      </div>

      {/* Status messages */}
      {status && (
        <div
          className={`mt-4 flex items-center gap-3 rounded-lg border p-4 ${
            status.type === "success"
              ? "border-green-500/20 bg-green-500/5 text-green-600 dark:text-green-400"
              : "border-destructive/20 bg-destructive/5 text-destructive"
          }`}
        >
          <p className="text-sm">{status.message}</p>
        </div>
      )}

      {/* Drag-and-drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`mt-6 rounded-xl border-2 border-dashed transition-colors ${
          isDragging
            ? "border-foreground bg-secondary"
            : "border-transparent"
        }`}
      >
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <p className="text-sm text-muted-foreground">加载中...</p>
          </div>
        ) : (
          <ImageGallery images={images} onDelete={handleDelete} />
        )}
      </div>

      {/* Upload hint */}
      <p className="mt-4 text-center text-xs text-muted-foreground">
        拖拽图片到页面上方区域快速上传，或点击「上传图片」按钮
      </p>
    </div>
  );
}
