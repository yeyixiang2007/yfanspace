"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { deletePost } from "@/app/admin/posts/actions";
import { useState } from "react";
import { ConfirmDialog } from "./ConfirmDialog";

export function PostActions({ slug }: { slug: string }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    setIsDeleting(true);
    await deletePost(slug);
    setShowConfirm(false);
    setIsDeleting(false);
  }

  return (
    <>
      <div className="flex items-center justify-end gap-1">
        <Link
          href={`/admin/posts/${slug}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          title="编辑"
        >
          <Pencil className="h-4 w-4" />
        </Link>
        <button
          onClick={() => setShowConfirm(true)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
          title="删除"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {showConfirm && (
        <ConfirmDialog
          title="确认删除"
          message={`确定要删除文章 "${slug}" 吗？此操作不可撤销。`}
          confirmLabel="删除"
          onConfirm={handleDelete}
          onCancel={() => setShowConfirm(false)}
          loading={isDeleting}
          destructive
        />
      )}
    </>
  );
}
