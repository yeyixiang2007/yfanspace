import Link from "next/link";

interface TagListProps {
  tags: string[];
  activeTag?: string;
}

export function TagList({ tags, activeTag }: TagListProps) {
  if (tags.length === 0) return null;

  return (
    <nav aria-label="标签筛选" className="flex flex-wrap items-center gap-1">
      <TagItem href="/blog" label="全部" isActive={activeTag === undefined} />
      {tags.map((tag) => (
        <TagItem
          key={tag}
          href={`/tags/${encodeURIComponent(tag)}`}
          label={tag}
          isActive={activeTag === tag}
        />
      ))}
    </nav>
  );
}

function TagItem({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      className={`
        relative inline-flex items-center rounded-lg px-3.5 py-2 text-sm font-medium
        transition-all duration-200 cursor-pointer
        ${
          isActive
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }
      `}
    >
      {label}
      {/* Active indicator — bottom underline */}
      {isActive && (
        <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-foreground" />
      )}
    </Link>
  );
}
