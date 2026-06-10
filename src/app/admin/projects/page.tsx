import Link from "next/link";
import { Plus, Upload, Star } from "lucide-react";
import { listMdxFiles } from "@/lib/admin/fs";
import { ProjectActions } from "@/components/admin/ProjectActions";

const CATEGORY_LABELS: Record<string, string> = {
  game: "游戏",
  "tech-art": "技术美术",
  interactive: "交互",
  other: "其他",
};

const ENGINE_LABELS: Record<string, string> = {
  godot: "Godot",
  unity: "Unity",
  unreal: "Unreal",
  web: "Web",
  other: "其他",
};

export default function ProjectsListPage() {
  const projects = listMdxFiles("projects");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">作品集管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {projects.length} 个项目</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/projects/upload"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Upload className="h-4 w-4" />
            上传
          </Link>
          <Link
            href="/admin/projects/new"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Plus className="h-4 w-4" />
            新建
          </Link>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/50">
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">标题</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">分类</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">引擎</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">日期</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">状态</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">操作</th>
            </tr>
          </thead>
          <tbody>
            {projects.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  暂无项目，点击&ldquo;新建&rdquo;或&ldquo;上传&rdquo;开始
                </td>
              </tr>
            ) : (
              projects.map((project) => (
                <tr
                  key={project.slug}
                  className="border-b border-border last:border-0 transition-colors hover:bg-secondary/30"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/projects/${project.slug}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {project.frontmatter.title}
                      </Link>
                      {project.frontmatter.featured && (
                        <Star className="h-3.5 w-3.5 shrink-0 text-yellow-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{project.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                      {CATEGORY_LABELS[project.frontmatter.category || ""] ||
                        project.frontmatter.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {project.frontmatter.engine
                      ? ENGINE_LABELS[project.frontmatter.engine] || project.frontmatter.engine
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{project.frontmatter.date}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={project.frontmatter.status || "completed"} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ProjectActions slug={project.slug} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    completed: "bg-green-500/10 text-green-600 dark:text-green-400",
    "in-progress": "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    archived: "bg-gray-500/10 text-gray-600 dark:text-gray-400",
  };
  const labels: Record<string, string> = {
    completed: "已完成",
    "in-progress": "进行中",
    archived: "已归档",
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        styles[status] || styles.completed
      }`}
    >
      {labels[status] || status}
    </span>
  );
}
