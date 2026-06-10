import { FileText, FolderKanban, Eye, EyeOff, Star, Clock } from "lucide-react";
import { getContentStats, listMdxFiles } from "@/lib/admin/fs";
import { listTimeline } from "@/lib/admin/data";

export default function AdminDashboardPage() {
  const stats = getContentStats();
  const timelineEntries = listTimeline();
  const recentPosts = listMdxFiles("posts").slice(0, 5);
  const recentProjects = listMdxFiles("projects").slice(0, 5);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">仪表盘</h1>
      <p className="mt-1 text-sm text-muted-foreground">网站内容概览</p>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<FileText className="h-5 w-5" />}
          label="文章总数"
          value={stats.totalPosts}
        />
        <StatCard icon={<EyeOff className="h-5 w-5" />} label="草稿" value={stats.draftPosts} />
        <StatCard
          icon={<FolderKanban className="h-5 w-5" />}
          label="项目总数"
          value={stats.totalProjects}
        />
        <StatCard
          icon={<Star className="h-5 w-5" />}
          label="精选项目"
          value={stats.featuredProjects}
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          label="时间线条目"
          value={timelineEntries.length}
        />
      </div>

      {/* Recent content */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Recent posts */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">最近文章</h2>
            <a
              href="/admin/posts"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              查看全部 →
            </a>
          </div>
          <div className="mt-3 space-y-2">
            {recentPosts.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">暂无文章</p>
            ) : (
              recentPosts.map((post) => (
                <a
                  key={post.slug}
                  href={`/admin/posts/${post.slug}`}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3 transition-colors hover:bg-secondary"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {post.frontmatter.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{post.frontmatter.date}</p>
                  </div>
                  {post.frontmatter.draft && (
                    <span className="ml-2 shrink-0 rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs font-medium text-yellow-600 dark:text-yellow-400">
                      草稿
                    </span>
                  )}
                </a>
              ))
            )}
          </div>
        </section>

        {/* Recent projects */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">最近项目</h2>
            <a
              href="/admin/projects"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              查看全部 →
            </a>
          </div>
          <div className="mt-3 space-y-2">
            {recentProjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">暂无项目</p>
            ) : (
              recentProjects.map((project) => (
                <a
                  key={project.slug}
                  href={`/admin/projects/${project.slug}`}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3 transition-colors hover:bg-secondary"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {project.frontmatter.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {project.frontmatter.category} · {project.frontmatter.date}
                    </p>
                  </div>
                  {project.frontmatter.featured && (
                    <Star className="ml-2 h-4 w-4 shrink-0 text-yellow-500" />
                  )}
                </a>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  );
}
