"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Post } from "#site/content";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

interface PostCardProps {
  post: Post;
  /** Index for stagger animation (0-based). */
  index?: number;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: "easeOut" as const },
  }),
};

export function PostCard({ post, index = 0 }: PostCardProps) {
  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      custom={index}
      className="h-full"
    >
      <Link
        href={post.permalink}
        className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-foreground/15"
      >
        {/* Cover image */}
        {post.cover ? (
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <Image
              src={post.cover}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>
        ) : (
          <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-muted via-muted to-accent">
            <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-foreground/[0.03]" />
            <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-foreground/[0.04]" />
            <span className="relative text-4xl font-bold text-foreground/10 select-none">
              {post.title.charAt(0)}
            </span>
          </div>
        )}

        {/* Content */}
        <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <time
              dateTime={post.date}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {formatDate(post.date)}
            </time>
            <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/30 sm:block" />
            <span className="text-xs text-muted-foreground">
              {post.readingTime} 分钟阅读
            </span>
            {post.tags.length > 0 && (
              <>
                <span className="hidden h-1 w-1 rounded-full bg-muted-foreground/30 sm:block" />
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {post.tags.slice(0, 3).join(" · ")}
                </span>
              </>
            )}
          </div>

          <h2 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-card-foreground transition-colors duration-200 group-hover:text-foreground sm:text-xl">
            {post.title}
          </h2>

          {post.description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {post.description}
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
