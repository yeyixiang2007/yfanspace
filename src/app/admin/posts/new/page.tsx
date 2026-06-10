"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPost } from "@/app/admin/posts/actions";
import { PostForm } from "@/components/admin/PostForm";

export default function NewPostPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError(null);
    const result = await createPost(formData);
    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
    } else {
      router.push(`/admin/posts/${result.slug}`);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">新建文章</h1>
      <p className="mt-1 text-sm text-muted-foreground">手动创建新的博客文章</p>

      {error && (
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mt-6">
        <PostForm action={handleSubmit} isSubmitting={isSubmitting} submitLabel="创建文章" />
      </div>
    </div>
  );
}
