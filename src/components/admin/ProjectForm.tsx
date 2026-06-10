"use client";

import { ImagePicker } from "./ImagePicker";

const CATEGORIES = [
  { value: "game", label: "游戏" },
  { value: "tech-art", label: "技术美术" },
  { value: "interactive", label: "交互" },
  { value: "other", label: "其他" },
] as const;

const ENGINES = [
  { value: "", label: "无" },
  { value: "godot", label: "Godot" },
  { value: "unity", label: "Unity" },
  { value: "unreal", label: "Unreal" },
  { value: "web", label: "Web" },
  { value: "other", label: "其他" },
] as const;

const STATUSES = [
  { value: "completed", label: "已完成" },
  { value: "in-progress", label: "进行中" },
  { value: "archived", label: "已归档" },
] as const;

interface ProjectFormProps {
  action: (formData: FormData) => void | Promise<void>;
  defaultValues?: {
    title?: string;
    description?: string;
    date?: string;
    category?: string;
    engine?: string;
    tags?: string[];
    featured?: boolean;
    status?: string;
    cover?: string;
    links?: {
      github?: string;
      play?: string;
      download?: string;
      bilibili?: string;
    };
    body?: string;
  };
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function ProjectForm({
  action,
  defaultValues,
  isSubmitting,
  submitLabel = "保存",
}: ProjectFormProps) {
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
          placeholder="项目标题"
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-foreground">
          描述 <span className="text-destructive">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={defaultValues?.description}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="项目简介"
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
            分类 <span className="text-destructive">*</span>
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue={defaultValues?.category || "game"}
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

      {/* Engine + Status row */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="engine" className="block text-sm font-medium text-foreground">
            引擎
          </label>
          <select
            id="engine"
            name="engine"
            defaultValue={defaultValues?.engine || ""}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {ENGINES.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-foreground">
            状态
          </label>
          <select
            id="status"
            name="status"
            defaultValue={defaultValues?.status || "completed"}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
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
          placeholder="用逗号分隔，如: Godot, 2D, 像素风"
        />
      </div>

      {/* Cover Image */}
      <ImagePicker
        name="cover"
        value={defaultValues?.cover}
        folder="projects"
        label="封面图片"
      />

      {/* Links */}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-foreground">外部链接</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="links.github" className="block text-xs text-muted-foreground">
              GitHub
            </label>
            <input
              id="links.github"
              name="links.github"
              type="url"
              defaultValue={defaultValues?.links?.github}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="https://github.com/..."
            />
          </div>
          <div>
            <label htmlFor="links.play" className="block text-xs text-muted-foreground">
              在线试玩
            </label>
            <input
              id="links.play"
              name="links.play"
              type="url"
              defaultValue={defaultValues?.links?.play}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="https://..."
            />
          </div>
          <div>
            <label htmlFor="links.download" className="block text-xs text-muted-foreground">
              下载
            </label>
            <input
              id="links.download"
              name="links.download"
              type="url"
              defaultValue={defaultValues?.links?.download}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="https://..."
            />
          </div>
          <div>
            <label htmlFor="links.bilibili" className="block text-xs text-muted-foreground">
              B站视频
            </label>
            <input
              id="links.bilibili"
              name="links.bilibili"
              type="url"
              defaultValue={defaultValues?.links?.bilibili}
              className="mt-1 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="https://www.bilibili.com/video/..."
            />
          </div>
        </div>
      </fieldset>

      {/* Featured */}
      <div className="flex items-center gap-3">
        <input
          id="featured"
          name="featured"
          type="checkbox"
          defaultChecked={defaultValues?.featured ?? false}
          className="h-4 w-4 rounded border-border text-foreground focus:ring-ring"
        />
        <label htmlFor="featured" className="text-sm text-foreground">
          设为精选项目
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
