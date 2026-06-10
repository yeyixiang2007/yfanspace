import { notFound } from "next/navigation";
import { getTimelineEntry } from "@/lib/admin/data";
import { TimelineForm } from "@/components/admin/TimelineForm";
import { updateEntry } from "../actions";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditTimelinePage({ params }: Props) {
  const { id } = await params;
  const entry = getTimelineEntry(id);
  if (!entry) notFound();

  const boundAction = updateEntry.bind(null, id);

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">编辑条目</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        编辑时间线条目「{entry.title}」
      </p>

      <div className="mt-6 rounded-xl border border-border p-6">
        <TimelineForm action={boundAction} defaultValues={entry} submitLabel="更新条目" />
      </div>
    </div>
  );
}
