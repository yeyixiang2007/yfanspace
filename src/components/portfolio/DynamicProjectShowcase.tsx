"use client";

import { Component, type ReactNode } from "react";
import { CanvasLoading } from "@/components/portfolio/GameCanvas";
import SHOWCASE_MAP from "@/components/portfolio/showcases";

/* ── Error Boundary ── */

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ShowcaseErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <p className="text-sm font-medium text-foreground">组件加载出错</p>
          <p className="max-w-md text-xs text-muted-foreground">
            {this.state.error?.message ?? "未知错误"}
          </p>
          <button
            type="button"
            onClick={this.reset}
            className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
          >
            重试
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/* ── Dynamic Loader ── */

interface DynamicProjectShowcaseProps {
  /** The project slug to look up in the showcase map. */
  slug: string;
}

/**
 * Renders a project-specific interactive showcase component if one exists
 * in the SHOWCASE_MAP. Otherwise renders nothing.
 *
 * Components are loaded with next/dynamic (ssr: false) and wrapped in
 * Suspense + ErrorBoundary for graceful loading and failure handling.
 */
export function DynamicProjectShowcase({ slug }: DynamicProjectShowcaseProps) {
  const ShowcaseComponent = SHOWCASE_MAP[slug];

  if (!ShowcaseComponent) {
    return null;
  }

  return (
    <ShowcaseErrorBoundary>
      <div className="my-8">
        <ShowcaseComponent />
      </div>
    </ShowcaseErrorBoundary>
  );
}
