"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateProject, deleteProject } from "@/app/admin/projects/actions";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";

interface ProjectData {
  slug: string;
  frontmatter: {
    title: string;
    description?: string;
    date: string;
    category?: string;
    engine?: string;
    tags?: string[];
    featured?: boolean;
    status?: string;
    cover?: string;
    links?: {
      github?: string;
      play?: string;
      download?: string;
      bilibili?: string;
    };
  };
  body: string;
}

export default function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const [slug, setSlug] = useState<string>("");
  const [project, setProject] = useState<ProjectData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    params.then(({ slug }) => {
      setSlug(slug);
      fetch(`/admin/projects/${slug}/data`)
        .then((res) => res.json())
        .then((data) => setProject(data))
        .catch(() => setError("无法加载项目"));
    });
  }, [params]);

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError(null);
    const result = await updateProject(slug, formData);
    if (result.error) {
      setError(result.error);
    }
    setIsSubmitting(false);
  }

  async function handleDelete() {
    setIsDeleting(true);
    await deleteProject(slug);
    router.push("/admin/projects");
  }

  if (!project && !error) {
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
            href="/admin/projects"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">编辑项目</h1>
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

      {project && (
        <div className="mt-6">
          <ProjectForm
            action={handleSubmit}
            defaultValues={{ ...project.frontmatter, body: project.body }}
            isSubmitting={isSubmitting}
            submitLabel="更新项目"
          />
        </div>
      )}

      {showDelete && (
        <ConfirmDialog
          title="确认删除"
          message={`确定要删除项目 "${slug}" 吗？此操作不可撤销。`}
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
