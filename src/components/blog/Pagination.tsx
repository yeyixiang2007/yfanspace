import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath = "/blog",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = generatePageNumbers(currentPage, totalPages);
  const separator = basePath.includes("?") ? "&" : "?";

  return (
    <nav
      aria-label="分页导航"
      className="mt-12 flex items-center justify-center gap-1"
    >
      {/* Previous */}
      <PaginationLink
        href={currentPage > 1 ? `${basePath}${separator}page=${currentPage - 1}` : undefined}
        ariaLabel="上一页"
        disabled={currentPage <= 1}
      >
        <ChevronLeft className="h-4 w-4" />
      </PaginationLink>

      {/* Page numbers */}
      {pages.map((page, i) =>
        page === "..." ? (
          <span
            key={`ellipsis-${i}`}
            className="flex h-9 w-9 items-center justify-center text-sm text-muted-foreground"
          >
            …
          </span>
        ) : (
          <PaginationLink
            key={page}
            href={`${basePath}${separator}page=${page}`}
            ariaLabel={`第 ${page} 页`}
            isActive={page === currentPage}
          >
            {page}
          </PaginationLink>
        )
      )}

      {/* Next */}
      <PaginationLink
        href={currentPage < totalPages ? `${basePath}${separator}page=${currentPage + 1}` : undefined}
        ariaLabel="下一页"
        disabled={currentPage >= totalPages}
      >
        <ChevronRight className="h-4 w-4" />
      </PaginationLink>
    </nav>
  );
}

function PaginationLink({
  href,
  ariaLabel,
  isActive,
  disabled,
  children,
}: {
  href?: string;
  ariaLabel: string;
  isActive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const baseClasses =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors duration-200";

  if (disabled || !href) {
    return (
      <span
        aria-label={ariaLabel}
        aria-disabled="true"
        className={`${baseClasses} cursor-not-allowed text-muted-foreground/40`}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={isActive ? "page" : undefined}
      className={`${baseClasses} cursor-pointer ${
        isActive
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

/**
 * Generate page number array with ellipsis.
 * e.g., [1, 2, 3, "...", 10] for currentPage=3, totalPages=10
 */
function generatePageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "...")[] = [];

  // Always show first page
  pages.push(1);

  if (current > 3) {
    pages.push("...");
  }

  // Pages around current
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) {
    pages.push("...");
  }

  // Always show last page
  pages.push(total);

  return pages;
}
