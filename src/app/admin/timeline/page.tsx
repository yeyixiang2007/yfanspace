import { Plus } from "lucide-react";
import { listTimeline } from "@/lib/admin/data";
import { TimelineActions } from "@/components/admin/TimelineActions";
import { createTimelineEntry } from "./actions";
import { TimelineForm } from "@/components/admin/TimelineForm";

const CATEGORY_LABELS: Record<string, string> = {
  education: "教育",
  work: "工作",
  project: "项目",
  award: "奖项",
};

export default function AdminTimelinePage() {
  const entries = listTimeline();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">时间线管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理首页展示的经历时间线
          </p>
        </div>
      </div>

      {/* Add new entry form */}
      <div className="mt-6 rounded-xl border border-border p-6">
        <h2 className="mb-4 text-lg font-semibold text-foreground">新增条目</h2>
        <TimelineForm action={createTimelineEntry} submitLabel="添加条目" />
      </div>

      {/* Entries list */}
      <div className="mt-6">
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          全部条目 ({entries.length})
        </h2>
        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            暂无时间线条目
          </p>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-lg border border-border px-4 py-3 transition-colors hover:bg-secondary"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">
                      {entry.title}
                    </p>
                    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground">
                      {CATEGORY_LABELS[entry.category] || entry.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {entry.date} · {entry.description}
                  </p>
                </div>
                <TimelineActions id={entry.id} title={entry.title} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
