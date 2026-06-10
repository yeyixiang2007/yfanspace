"use client";

import { ImagePicker } from "./ImagePicker";

const CATEGORIES = [
  { value: "", label: "无" },
  { value: "tech", label: "技术" },
  { value: "game-dev", label: "游戏开发" },
  { value: "graphics", label: "图形学" },
  { value: "life", label: "生活" },
  { value: "other", label: "其他" },
] as const;

interface PostFormProps {
  action: (formData: FormData) => void | Promise<void>;
  defaultValues?: {
    title?: string;
    description?: string;
    date?: string;
    category?: string;
    tags?: string[];
    draft?: boolean;
    cover?: string;
    body?: string;
  };
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function PostForm({
  action,
  defaultValues,
  isSubmitting,
  submitLabel = "保存",
}: PostFormProps) {
  return (
    <form action={action} className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-foreground">
          标题 <span className="text-destructive">*</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={defaultValues?.title}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="文章标题"
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-foreground">
          描述
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={defaultValues?.description}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="文章简介（可选）"
        />
      </div>

      {/* Date + Category row */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-foreground">
            日期 <span className="text-destructive">*</span>
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={defaultValues?.date || new Date().toISOString().slice(0, 10)}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-foreground">
            分类
          </label>
          <select
            id="category"
            name="category"
            defaultValue={defaultValues?.category || ""}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-foreground">
          标签
        </label>
        <input
          id="tags"
          name="tags"
          type="text"
          defaultValue={defaultValues?.tags?.join(", ")}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="用逗号分隔，如: React, TypeScript, Next.js"
        />
        <p className="mt-1 text-xs text-muted-foreground">多个标签用逗号分隔</p>
      </div>

      {/* Cover Image */}
      <ImagePicker
        name="cover"
        value={defaultValues?.cover}
        folder="posts"
        label="封面图片"
      />

      {/* Draft */}
      <div className="flex items-center gap-3">
        <input
          id="draft"
          name="draft"
          type="checkbox"
          defaultChecked={defaultValues?.draft ?? true}
          className="h-4 w-4 rounded border-border text-foreground focus:ring-ring"
        />
        <label htmlFor="draft" className="text-sm text-foreground">
          保存为草稿
        </label>
      </div>

      {/* Body */}
      <div>
        <label htmlFor="body" className="block text-sm font-medium text-foreground">
          正文 (MDX)
        </label>
        <textarea
          id="body"
          name="body"
          rows={20}
          defaultValue={defaultValues?.body}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="在此输入 MDX 内容..."
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-lg bg-neutral-900 px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {isSubmitting ? "保存中..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
