import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, s } from "velite";
import rehypeShiki from "@shikijs/rehype";
import rehypeSlug from "rehype-slug";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// Cast to resolve unified version mismatch between Velite and @shikijs/rehype
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rehypeShikiPlugin = rehypeShiki as any;

/**
 * Estimate reading time from raw text.
 * Chinese: ~400 chars/min, English: ~200 words/min
 */
function estimateReadingTime(text: string): number {
  const chineseChars = (text.match(/[一-鿿]/g) || []).length;
  const englishWords = (text.replace(/[一-鿿]/g, "").match(/\b[a-zA-Z]+\b/g) || []).length;
  const minutes = chineseChars / 400 + englishWords / 200;
  return Math.max(1, Math.round(minutes));
}

interface TocEntry {
  id: string;
  text: string;
  level: number;
}

/**
 * Extract h2/h3 headings from raw MDX content.
 * Generates slug IDs matching rehype-slug's default behavior.
 */
function extractHeadings(content: string): TocEntry[] {
  const headings: TocEntry[] = [];
  const lines = content.split("\n");

  for (const line of lines) {
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].replace(/\*\*|__|\*|_|`/g, "").trim();
      const id = text
        .toLowerCase()
        .replace(/[^\w一-鿿\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
      headings.push({ id, text, level });
    }
  }

  return headings;
}

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  mdx: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      rehypeSlug,
      rehypeKatex,
      [
        rehypeShikiPlugin,
        {
          themes: {
            light: "github-light",
            dark: "one-dark-pro",
          },
          defaultColor: false,
        },
      ],
    ],
  },
  collections: {
    posts: {
      name: "Post",
      pattern: "blog/**/*.mdx",
      schema: s
        .object({
          title: s.string().max(99),
          slug: s.path(),
          date: s.isodate(),
          updated: s.isodate().optional(),
          description: s.string().max(999),
          cover: s.image().optional(),
          tags: s.array(s.string()).default([]),
          draft: s.boolean().default(false),
          author: s.string().default("叶以翔"),
          series: s.string().optional(),
          seriesOrder: s.number().int().positive().optional(),
          lang: s.enum(["zh", "en"]).default("zh"),
          canonical: s.string().url().optional(),
          body: s.mdx(),
        })
        .transform((data) => {
          const slug = data.slug.replace(/^blog\//, "");
          // Read raw MDX to calculate reading time and extract headings
          const rawPath = join(process.cwd(), "content", "blog", `${slug}.mdx`);
          const raw = readFileSync(rawPath, "utf-8");
          // Strip frontmatter
          const content = raw.replace(/^---[\s\S]*?---\n*/, "");
          const readingTime = estimateReadingTime(content);
          const toc = extractHeadings(content);

          // Word count: Chinese chars + English words
          const chineseChars = (content.match(/[一-鿿]/g) || []).length;
          const englishWords = (content.replace(/[一-鿿]/g, "").match(/\b[a-zA-Z]+\b/g) || []).length;
          const wordCount = chineseChars + englishWords;

          const year = data.date.slice(0, 4);

          return {
            ...data,
            slug,
            permalink: `/blog/${slug}`,
            readingTime,
            toc,
            wordCount,
            year,
          };
        }),
    },
    projects: {
      name: "Project",
      pattern: "portfolio/**/*.mdx",
      schema: s
        .object({
          title: s.string().max(99),
          slug: s.path(),
          description: s.string().max(999),
          cover: s.image().optional(),
          tags: s.array(s.string()).default([]),
          category: s.enum(["game", "tech-art", "interactive", "other"]),
          engine: s
            .enum(["godot", "unity", "unreal", "web", "other"])
            .optional(),
          links: s
            .object({
              github: s.string().url().optional(),
              play: s.string().url().optional(),
              download: s.string().url().optional(),
              bilibili: s.string().url().optional(),
            })
            .default({}),
          featured: s.boolean().default(false),
          status: s.enum(["completed", "in-progress", "archived"]).default("completed"),
          date: s.isodate(),
          body: s.mdx(),
        })
        .transform((data) => {
          const slug = data.slug.replace(/^portfolio\//, "");
          const year = data.date.slice(0, 4);
          return {
            ...data,
            slug,
            permalink: `/portfolio/${slug}`,
            year,
          };
        }),
    },
  },
});
