"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updatePost, deletePost } from "@/app/admin/posts/actions";
import { PostForm } from "@/components/admin/PostForm";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";

interface PostData {
  slug: string;
  frontmatter: {
    title: string;
    date: string;
    description?: string;
    category?: string;
    tags?: string[];
    draft?: boolean;
    cover?: string;
  };
  body: string;
}

export default function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const [slug, setSlug] = useState<string>("");
  const [post, setPost] = useState<PostData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    params.then(({ slug }) => {
      setSlug(slug);
      fetch(`/admin/posts/${slug}/data`)
        .then((res) => res.json())
        .then((data) => setPost(data))
        .catch(() => setError("无法加载文章"));
    });
  }, [params]);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError(null);
    const result = await updatePost(slug, formData);
    if (result.error) {
      setError(result.error);
    }
    setIsSubmitting(false);
  }

  async function handleDelete() {
    setIsDeleting(true);
    await deletePost(slug);
    router.push("/admin/posts");
  }

  if (!post && !error) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/posts"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">编辑文章</h1>
            <p className="text-sm text-muted-foreground">/{slug}</p>
          </div>
        </div>
        <button
          onClick={() => setShowDelete(true)}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
          删除
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {post && (
        <div className="mt-6">
          <PostForm
            action={handleSubmit}
            defaultValues={{ ...post.frontmatter, body: post.body }}
            isSubmitting={isSubmitting}
            submitLabel="更新文章"
          />
        </div>
      )}

      {showDelete && (
        <ConfirmDialog
          title="确认删除"
          message={`确定要删除文章 "${slug}" 吗？此操作不可撤销。`}
          confirmLabel="删除"
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          loading={isDeleting}
          destructive
        />
      )}
    </div>
  );
}
