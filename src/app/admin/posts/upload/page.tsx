"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { uploadPost } from "@/app/admin/posts/actions";

export default function UploadPostPage() {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleUpload(file: File) {
    if (!file.name.endsWith(".mdx")) {
      setStatus({ type: "error", message: "请上传 .mdx 文件" });
      return;
    }

    setIsUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadPost(formData);

    if (result.error) {
      setStatus({ type: "error", message: result.error });
    } else {
      setStatus({ type: "success", message: `文章上传成功！Slug: ${result.slug}` });
      setTimeout(() => router.push(`/admin/posts/${result.slug}`), 1000);
    }
    setIsUploading(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">上传文章</h1>
      <p className="mt-1 text-sm text-muted-foreground">从 Obsidian 导出的 .mdx 文件上传到博客</p>

      <div className="mt-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors ${
            isDragging
              ? "border-foreground bg-secondary"
              : "border-border hover:border-muted-foreground"
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
            <Upload className="h-6 w-6" />
          </div>
          <p className="mt-4 text-sm font-medium text-foreground">拖拽 .mdx 文件到这里</p>
          <p className="mt-1 text-xs text-muted-foreground">或点击选择文件</p>
          <input
            type="file"
            accept=".mdx"
            onChange={handleFileChange}
            className="absolute inset-0 cursor-pointer opacity-0"
            disabled={isUploading}
          />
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
            {status.type === "success" ? (
              <CheckCircle className="h-5 w-5 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" />
            )}
            <p className="text-sm">{status.message}</p>
          </div>
        )}

        {/* Info */}
        <div className="mt-6 rounded-lg border border-border p-4">
          <h3 className="text-sm font-medium text-foreground">上传说明</h3>
          <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-3 w-3 shrink-0" />
              支持标准 MDX 格式，包含 YAML frontmatter
            </li>
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-3 w-3 shrink-0" />
              文件名将作为文章的 slug（URL 路径）
            </li>
            <li className="flex items-start gap-2">
              <FileText className="mt-0.5 h-3 w-3 shrink-0" />
              如果 slug 已存在，上传将失败
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
