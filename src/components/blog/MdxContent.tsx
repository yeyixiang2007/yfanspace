"use client";

import { useMDXComponent } from "@/lib/mdx";
import { Callout } from "@/components/mdx/Callout";
import { ImageLightbox } from "@/components/mdx/ImageLightbox";
import { HeadingAnchor } from "@/components/mdx/HeadingAnchor";
import { BilibiliEmbed } from "@/components/portfolio/BilibiliEmbed";
import { ImageGallery } from "@/components/portfolio/ImageGallery";

interface MdxContentProps {
  body: string;
}

/**
 * MDX content renderer — maps HTML elements to styled components
 * using the project's design tokens.
 *
 * Custom MDX components:
 * - `Callout` — info/warning/error admonition boxes
 * - `ImageLightbox` — click-to-zoom images with Esc-to-close
 * - `HeadingAnchor` — headings with hover-reveal anchor links
 *
 * Shiki-rehype transforms code blocks at build time, injecting
 * CSS variable-based spans. The `pre` and `code` components detect
 * Shiki output (via `shiki` class) and skip redundant styling.
 */
const mdxComponents = {
  /* ---- Custom components (usable in MDX as JSX) ---- */
  Callout,
  BilibiliEmbed,
  ImageGallery,

  /* ---- Headings with anchor links ---- */
  h2: ({ children, id, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <HeadingAnchor as="h2" id={id} {...props}>
      {children}
    </HeadingAnchor>
  ),
  h3: ({ children, id, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <HeadingAnchor as="h3" id={id} {...props}>
      {children}
    </HeadingAnchor>
  ),
  h4: ({ children, id, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <HeadingAnchor as="h4" id={id} {...props}>
      {children}
    </HeadingAnchor>
  ),

  /* ---- Body text ---- */
  p: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-4 leading-7 text-foreground/90" {...props}>
      {children}
    </p>
  ),
  a: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      href={href}
      className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground/60"
      {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
    </a>
  ),

  /* ---- Lists ---- */
  ul: ({ children, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-4 ml-6 list-disc space-y-2 text-foreground/90" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-4 ml-6 list-decimal space-y-2 text-foreground/90" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }: React.LiHTMLAttributes<HTMLLIElement>) => (
    <li className="leading-7" {...props}>
      {children}
    </li>
  ),

  /* ---- Block elements ---- */
  blockquote: ({ children, ...props }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="mb-4 border-l-4 border-border pl-4 text-muted-foreground italic"
      {...props}
    >
      {children}
    </blockquote>
  ),
  hr: ({ ...props }: React.HTMLAttributes<HTMLHRElement>) => (
    <hr className="my-8 border-border" {...props} />
  ),

  /* ---- Code blocks (Shiki-aware) ---- */
  pre: ({ children, className: propClass, ...rest }: React.HTMLAttributes<HTMLPreElement>) => {
    const isShiki = propClass?.includes("shiki");

    const mergedClass = isShiki
      ? `shiki-wrapper mb-4 overflow-x-auto rounded-xl border border-border p-4 text-sm leading-relaxed ${propClass ?? ""}`
      : `mb-4 overflow-x-auto rounded-xl border border-border bg-code-bg p-4 text-sm leading-relaxed ${propClass ?? ""}`;

    return (
      <pre className={mergedClass.trim()} {...rest}>
        {children}
      </pre>
    );
  },
  code: ({ children, className: propClass, ...rest }: React.HTMLAttributes<HTMLElement>) => {
    // Inside a Shiki pre — let Shiki handle all styling
    if (propClass?.includes("language-")) {
      return (
        <code className={propClass} {...rest}>
          {children}
        </code>
      );
    }

    // Inline code (no language class)
    return (
      <code
        className={`rounded-md border border-border bg-code-bg px-1.5 py-0.5 text-sm text-code-foreground ${propClass ?? ""}`.trim()}
        {...rest}
      >
        {children}
      </code>
    );
  },

  /* ---- Images with lightbox ---- */
  img: ({ src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <ImageLightbox src={src} alt={alt} {...props} />
  ),

  /* ---- Tables ---- */
  table: ({ children, ...props }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="mb-4 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="border-b border-border" {...props}>
      {children}
    </thead>
  ),
  th: ({ children, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
    <th className="px-4 py-3 text-left font-semibold text-foreground" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
    <td className="border-b border-border/50 px-4 py-3 text-foreground/90" {...props}>
      {children}
    </td>
  ),

  /* ---- Inline ---- */
  strong: ({ children, ...props }: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-foreground" {...props}>
      {children}
    </strong>
  ),
};

export function MdxContent({ body }: MdxContentProps) {
  const MDXComponent = useMDXComponent(body);

  return (
    <article className="prose-custom">
      <MDXComponent components={mdxComponents} />
    </article>
  );
}
