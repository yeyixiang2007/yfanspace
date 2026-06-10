"use client";

import type { TimelineEntry } from "@/lib/admin/data";

interface TimelineFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: (formData: FormData) => any;
  defaultValues?: Partial<TimelineEntry>;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const ICON_OPTIONS = [
  { value: "graduation-cap", label: "毕业帽" },
  { value: "briefcase", label: "公文包" },
  { value: "code-2", label: "代码" },
  { value: "gamepad-2", label: "游戏手柄" },
  { value: "palette", label: "调色板" },
  { value: "trophy", label: "奖杯" },
  { value: "star", label: "星星" },
  { value: "rocket", label: "火箭" },
  { value: "book-open", label: "书本" },
  { value: "circle", label: "圆点" },
];

const CATEGORY_OPTIONS = [
  { value: "education", label: "教育" },
  { value: "work", label: "工作" },
  { value: "project", label: "项目" },
  { value: "award", label: "奖项" },
];

export function TimelineForm({
  action,
  defaultValues,
  isSubmitting,
  submitLabel = "保存",
}: TimelineFormProps) {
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
          placeholder="经历标题"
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
          rows={3}
          defaultValue={defaultValues?.description}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="简要描述这段经历"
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
            type="month"
            required
            defaultValue={defaultValues?.date}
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
            defaultValue={defaultValues?.category || "project"}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Icon */}
      <div>
        <label htmlFor="icon" className="block text-sm font-medium text-foreground">
          图标
        </label>
        <select
          id="icon"
          name="icon"
          defaultValue={defaultValues?.icon || "circle"}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {ICON_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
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
