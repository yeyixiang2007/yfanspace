import Link from "next/link";
import { Plus, Upload, Eye } from "lucide-react";
import { listMdxFiles } from "@/lib/admin/fs";
import { PostActions } from "@/components/admin/PostActions";

const CATEGORY_LABELS: Record<string, string> = {
  tech: "技术",
  "game-dev": "游戏开发",
  graphics: "图形学",
  life: "生活",
  other: "其他",
};

export default function PostsListPage() {
  const posts = listMdxFiles("posts");

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">文章管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">共 {posts.length} 篇文章</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/posts/upload"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <Upload className="h-4 w-4" />
            上传
          </Link>
          <Link
            href="/admin/posts/new"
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
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">日期</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">标签</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">状态</th>
              <th className="px-4 py-3 text-right font-medium text-muted-foreground">操作</th>
            </tr>
          </thead>
          <tbody>
            {posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                  暂无文章，点击&ldquo;新建&rdquo;或&ldquo;上传&rdquo;开始
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr
                  key={post.slug}
                  className="border-b border-border last:border-0 transition-colors hover:bg-secondary/30"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/posts/${post.slug}`}
                      className="font-medium text-foreground hover:underline"
                    >
                      {post.frontmatter.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">{post.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    {post.frontmatter.category ? (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                        {CATEGORY_LABELS[post.frontmatter.category] || post.frontmatter.category}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground/50">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{post.frontmatter.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {post.frontmatter.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {post.frontmatter.draft ? (
                      <span className="rounded-full bg-yellow-500/10 px-2 py-0.5 text-xs font-medium text-yellow-600 dark:text-yellow-400">
                        草稿
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                        已发布
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {post.frontmatter.draft && (
                        <a
                          href={`/blog/${post.slug}?preview=true`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          title="预览草稿"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <PostActions slug={post.slug} />
                    </div>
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
