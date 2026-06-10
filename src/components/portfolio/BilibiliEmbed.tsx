import { AlertCircle } from "lucide-react";

interface BilibiliEmbedProps {
  /** Bilibili BV number (e.g. "BV1xx411c7XX") or full URL. */
  bvid: string;
  /** Optional title for accessibility. */
  title?: string;
}

/**
 * Extract BV ID from a Bilibili URL or return as-is if already a BV ID.
 * Supports formats:
 *   - BV1xx411c7XX
 *   - https://www.bilibili.com/video/BV1xx411c7XX
 *   - https://www.bilibili.com/video/BV1xx411c7XX/
 *   - https://www.bilibili.com/video/BV1xx411c7XX/?spm_id_from=...
 */
function extractBvid(input: string): string | null {
  const trimmed = input.trim();

  // Already a BV ID
  if (/^BV[\w]+$/i.test(trimmed)) {
    return trimmed;
  }

  // Extract from URL
  const match = trimmed.match(/BV[\w]+/i);
  return match ? match[0] : null;
}

export function BilibiliEmbed({ bvid, title }: BilibiliEmbedProps) {
  const extracted = extractBvid(bvid);

  if (!extracted) {
    return (
      <div className="my-6 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>无效的 Bilibili 链接：{bvid}</span>
      </div>
    );
  }

  const embedUrl = `https://player.bilibili.com/player.html?bvid=${extracted}&high_quality=1`;

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-border">
      {/* Responsive 16:9 container */}
      <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
        <iframe
          src={embedUrl}
          title={title ?? `Bilibili 视频 ${extracted}`}
          className="absolute inset-0 h-full w-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          loading="lazy"
        />
      </div>
    </div>
  );
}
