"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/app/admin/projects/actions";
import { ProjectForm } from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError(null);
    const result = await createProject(formData);
    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
    } else {
      router.push(`/admin/projects/${result.slug}`);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground">新建项目</h1>
      <p className="mt-1 text-sm text-muted-foreground">添加新的作品集项目</p>

      {error && (
        <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="mt-6">
        <ProjectForm action={handleSubmit} isSubmitting={isSubmitting} submitLabel="创建项目" />
      </div>
    </div>
  );
}
