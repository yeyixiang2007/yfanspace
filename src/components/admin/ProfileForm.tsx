"use client";

import { useState } from "react";
import type { ProfileData } from "@/lib/admin/data";

interface ProfileFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: (formData: FormData) => any;
  defaultValues: ProfileData;
  isSubmitting?: boolean;
}

export function ProfileForm({
  action,
  defaultValues,
  isSubmitting,
}: ProfileFormProps) {
  const [heatmapMode, setHeatmapMode] = useState(
    defaultValues.heatmap?.mode || "random"
  );

  return (
    <form action={action} className="space-y-6">
      {/* Basic info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-foreground">
            姓名 <span className="text-destructive">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            defaultValue={defaultValues.name}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="姓名"
          />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-foreground">
            角色标签
          </label>
          <input
            id="role"
            name="role"
            type="text"
            defaultValue={defaultValues.role}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="如: 全栈开发"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="university" className="block text-sm font-medium text-foreground">
            学校
          </label>
          <input
            id="university"
            name="university"
            type="text"
            defaultValue={defaultValues.university}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="学校名称"
          />
        </div>
        <div>
          <label htmlFor="major" className="block text-sm font-medium text-foreground">
            专业
          </label>
          <input
            id="major"
            name="major"
            type="text"
            defaultValue={defaultValues.major}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="专业名称"
          />
        </div>
        <div>
          <label htmlFor="avatarLetter" className="block text-sm font-medium text-foreground">
            头像字母
          </label>
          <input
            id="avatarLetter"
            name="avatarLetter"
            type="text"
            maxLength={2}
            defaultValue={defaultValues.avatarLetter}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="头像中显示的字母"
          />
        </div>
      </div>

      {/* Bio */}
      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-foreground">
          个人简介
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          defaultValue={defaultValues.bio}
          className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="个人简介"
        />
      </div>

      {/* Focus areas */}
      <div>
        <label htmlFor="focusAreas" className="block text-sm font-medium text-foreground">
          专注领域
        </label>
        <input
          id="focusAreas"
          name="focusAreas"
          type="text"
          defaultValue={defaultValues.focusAreas.map((f) => f.label).join(", ")}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="用逗号分隔，如: 全栈开发, 游戏开发, 图形学"
        />
        <p className="mt-1 text-xs text-muted-foreground">多个领域用逗号分隔</p>
      </div>

      {/* Tools */}
      <div>
        <label htmlFor="tools" className="block text-sm font-medium text-foreground">
          技术栈
        </label>
        <input
          id="tools"
          name="tools"
          type="text"
          defaultValue={defaultValues.tools.map((t) => t.name).join(", ")}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          placeholder="用逗号分隔，如: TypeScript, React / Next.js, Godot"
        />
        <p className="mt-1 text-xs text-muted-foreground">多个技术用逗号分隔</p>
      </div>

      {/* Social links */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="github" className="block text-sm font-medium text-foreground">
            GitHub URL
          </label>
          <input
            id="github"
            name="socialLinks.github"
            type="url"
            defaultValue={defaultValues.socialLinks.github}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="https://github.com/..."
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground">
            邮箱
          </label>
          <input
            id="email"
            name="socialLinks.email"
            type="email"
            defaultValue={defaultValues.socialLinks.email}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            placeholder="hi@example.com"
          />
        </div>
      </div>

      {/* Heatmap config */}
      <fieldset className="space-y-4 rounded-xl border border-border p-4">
        <legend className="px-2 text-sm font-medium text-foreground">热力图配置</legend>

        <div>
          <label htmlFor="heatmap.mode" className="block text-sm font-medium text-foreground">
            数据来源
          </label>
          <select
            id="heatmap.mode"
            name="heatmap.mode"
            value={heatmapMode}
            onChange={(e) =>
              setHeatmapMode(e.target.value as "random" | "github" | "articles")
            }
            className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="random">随机生成（可调强度）</option>
            <option value="github">从 GitHub 拉取</option>
            <option value="articles">根据文章计算</option>
          </select>
        </div>

        {heatmapMode === "random" && (
          <div>
            <label
              htmlFor="heatmap.intensity"
              className="block text-sm font-medium text-foreground"
            >
              强度: {Math.round((defaultValues.heatmap?.intensity ?? 0.5) * 100)}%
            </label>
            <input
              id="heatmap.intensity"
              name="heatmap.intensity"
              type="range"
              min="0"
              max="100"
              defaultValue={Math.round(
                (defaultValues.heatmap?.intensity ?? 0.5) * 100
              )}
              className="mt-1 w-full accent-foreground"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              控制热力图中活跃格子的密度
            </p>
          </div>
        )}

        {heatmapMode === "github" && (
          <div>
            <label
              htmlFor="heatmap.githubUsername"
              className="block text-sm font-medium text-foreground"
            >
              GitHub 用户名
            </label>
            <input
              id="heatmap.githubUsername"
              name="heatmap.githubUsername"
              type="text"
              defaultValue={defaultValues.heatmap?.githubUsername || ""}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="your-github-username"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              将拉取该用户近一年的贡献数据
            </p>
          </div>
        )}

        {heatmapMode === "articles" && (
          <p className="text-sm text-muted-foreground">
            根据已发布文章的日期自动计算近 64 周的活跃度。
          </p>
        )}
      </fieldset>

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 rounded-lg bg-neutral-900 px-6 text-sm font-medium text-white transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {isSubmitting ? "保存中..." : "保存个人信息"}
        </button>
      </div>
    </form>
  );
}
