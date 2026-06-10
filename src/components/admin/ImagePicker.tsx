"use client";

import { useState, useEffect, useCallback } from "react";
import { Image as ImageIcon, X, Upload } from "lucide-react";
import { ImageGallery } from "./ImageGallery";
import { listImages, uploadImage, deleteImage } from "@/app/admin/images/actions";

interface ImagePickerProps {
  name: string;
  value?: string;
  folder?: string;
  label?: string;
}

export function ImagePicker({
  name,
  value,
  folder = "misc",
  label = "封面图片",
}: ImagePickerProps) {
  const [currentValue, setCurrentValue] = useState(value ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [images, setImages] = useState<
    { name: string; path: string; size: number; mtime: number }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const loadImages = useCallback(async () => {
    setLoading(true);
    try {
      const all = await listImages();
      setImages(all);
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isOpen) loadImages();
  }, [isOpen, loadImages]);

  async function handleUpload(file: File) {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);
    const result = await uploadImage(formData);
    if (result.path) {
      setCurrentValue(result.path);
      setIsOpen(false);
    }
    setIsUploading(false);
  }

  async function handleDelete(path: string) {
    await deleteImage(path);
    await loadImages();
  }

  function handleSelect(path: string) {
    setCurrentValue(path);
    setIsOpen(false);
  }

  function handleClear() {
    setCurrentValue("");
  }

  return (
    <div>
      <label className="block text-sm font-medium text-foreground">{label}</label>

      {/* Current value display */}
      <div className="mt-1 flex items-center gap-3">
        {currentValue ? (
          <div className="relative flex items-center gap-3 rounded-lg border border-border bg-background p-2 flex-1">
            <div className="h-12 w-16 shrink-0 overflow-hidden rounded bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentValue}
                alt="封面预览"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="truncate text-xs text-muted-foreground flex-1">
              {currentValue}
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground flex-1">
            <ImageIcon className="h-4 w-4" />
            <span>未选择封面图片</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="shrink-0 h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
        >
          选择
        </button>
      </div>

      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={currentValue} />

      {/* Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative flex max-h-[80vh] w-full max-w-3xl flex-col rounded-2xl border border-border bg-background shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <h2 className="text-lg font-semibold text-foreground">选择图片</h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Upload bar */}
            <div className="border-b border-border px-6 py-3">
              <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg bg-foreground px-3 text-sm font-medium text-background transition-opacity hover:opacity-90">
                <Upload className="h-3.5 w-3.5" />
                {isUploading ? "上传中..." : "上传新图片"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(file);
                  }}
                />
              </label>
            </div>

            {/* Gallery */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <p className="text-sm text-muted-foreground">加载中...</p>
                </div>
              ) : (
                <ImageGallery
                  images={images}
                  onDelete={handleDelete}
                  onSelect={handleSelect}
                  selectable
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
