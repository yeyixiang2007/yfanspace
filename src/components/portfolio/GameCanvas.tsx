"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  Suspense,
  type ReactNode,
} from "react";
import { Maximize, Minimize, Loader2 } from "lucide-react";

/* ── Loading fallback ── */

function CanvasLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-muted/50">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">加载中…</span>
      </div>
    </div>
  );
}

/* ── Error boundary ── */

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface CanvasErrorProps {
  error: Error;
  reset: () => void;
}

function CanvasError({ error, reset }: CanvasErrorProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-muted/50 p-6 text-center">
      <p className="text-sm font-medium text-foreground">渲染出错</p>
      <p className="max-w-md text-xs text-muted-foreground">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
      >
        重试
      </button>
    </div>
  );
}

/* ── Main component ── */

interface GameCanvasProps {
  /** The interactive content (WebGL scene, Canvas, etc.). */
  children: ReactNode;
  /** Optional fixed aspect ratio (e.g. "16/9"). Defaults to 16/9. */
  aspectRatio?: string;
  /** Optional className for the outer container. */
  className?: string;
}

/**
 * GameCanvas — universal container for interactive WebGL / Canvas / Three.js scenes.
 *
 * Features:
 * - Fullscreen toggle (Fullscreen API)
 * - ESC to exit fullscreen
 * - Responsive sizing via ResizeObserver
 * - DPR (device pixel ratio) handling
 * - Suspense loading state
 * - WebGL context cleanup on unmount
 */
export function GameCanvas({
  children,
  aspectRatio = "16/9",
  className = "",
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  /* ── Fullscreen toggle ── */

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen API not supported or blocked
    }
  }, []);

  // Listen for fullscreen changes (including ESC exit)
  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(!!document.fullscreenElement);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  /* ── Responsive sizing ── */

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.round(width * (window.devicePixelRatio || 1)),
          height: Math.round(height * (window.devicePixelRatio || 1)),
        });
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* ── WebGL context cleanup on unmount ── */

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      if (!el) return;
      // Find all canvas elements and lose their WebGL context
      const canvases = el.querySelectorAll("canvas");
      canvases.forEach((canvas) => {
        const gl =
          (canvas.getContext("webgl") as WebGLRenderingContext | null) ||
          (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
          (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);
        if (gl) {
          const ext = gl.getExtension("WEBGL_lose_context");
          ext?.loseContext();
        }
      });
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-xl border border-border bg-muted/30 ${
        isFullscreen ? "" : ""
      } ${className}`}
      style={isFullscreen ? undefined : { aspectRatio }}
      data-canvas-width={dimensions.width}
      data-canvas-height={dimensions.height}
    >
      {/* Content with Suspense */}
      <Suspense fallback={<CanvasLoading />}>{children}</Suspense>

      {/* Fullscreen toggle */}
      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-md bg-background/80 text-muted-foreground backdrop-blur-sm transition-colors hover:bg-background hover:text-foreground cursor-pointer"
        aria-label={isFullscreen ? "退出全屏" : "全屏"}
      >
        {isFullscreen ? (
          <Minimize className="h-4 w-4" />
        ) : (
          <Maximize className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}

export { CanvasError, CanvasLoading };
