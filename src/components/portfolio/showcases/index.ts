import dynamic from "next/dynamic";
import { CanvasLoading, CanvasError } from "@/components/portfolio/GameCanvas";

/**
 * Slug → Dynamic Component mapping.
 *
 * Each entry maps a project slug to a dynamically-loaded component
 * that will be rendered in the project detail page's showcase area.
 *
 * Usage:
 *   Add an entry when a project gets a custom interactive showcase.
 *   The component is loaded with `ssr: false` (client-only) and
 *   wrapped in Suspense + ErrorBoundary automatically.
 *
 * Example:
 *   "shader-playground": dynamic(() => import("./ShaderPlayground"), {
 *     loading: () => <CanvasLoading />,
 *     ssr: false,
 *   }),
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SHOWCASE_MAP: Record<string, React.ComponentType<any>> = {
  // Add project-specific showcases here as they are built.
  // Example:
  // "shader-playground": dynamic(() => import("./ShaderPlayground"), {
  //   loading: () => <CanvasLoading />,
  //   ssr: false,
  // }),
};

export default SHOWCASE_MAP;
