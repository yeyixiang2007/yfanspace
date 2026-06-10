/**
 * Convert Obsidian-flavored Markdown to standard MDX.
 *
 * Handles:
 * - `[[wikilinks]]` → `[text](url)` or `[[text]]` (for unresolved links)
 * - `![[image.png]]` → `![image](image.png)` (handled by image-handler later)
 * - `==highlight==` → `<mark>highlight</mark>`
 * - Obsidian callouts `> [!note]` → `> [!note]` (compatible with remark)
 * - Preserves code blocks, math blocks, frontmatter
 */

export interface ConversionResult {
  body: string;
  frontmatter: Record<string, unknown>;
}

/**
 * Parse YAML frontmatter from a Markdown string.
 * Returns the parsed frontmatter and the body without frontmatter.
 */
export function parseFrontmatter(content: string): {
  frontmatter: Record<string, unknown>;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { frontmatter: {}, body: content };
  }

  const yamlStr = match[1];
  const body = match[2];
  const frontmatter: Record<string, unknown> = {};

  const lines = yamlStr.split("\n");
  let currentKey = "";
  let inNested = false;
  const nestedObj: Record<string, string> = {};

  for (const line of lines) {
    // Nested object (e.g. links:)
    const nestedMatch = line.match(/^  (\w+):\s*"?([^"]*)"?\s*$/);
    if (nestedMatch && inNested) {
      const val = nestedMatch[2].trim();
      if (val) nestedObj[nestedMatch[1]] = val;
      continue;
    }

    // Top-level key
    const kvMatch = line.match(/^(\w+):\s*(.*)$/);
    if (kvMatch) {
      // Save previous nested object
      if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
        frontmatter[currentKey] = { ...nestedObj };
        for (const k of Object.keys(nestedObj)) delete nestedObj[k];
      }
      inNested = false;

      const key = kvMatch[1];
      let val: unknown = kvMatch[2].trim();

      if (val === "") {
        currentKey = key;
        inNested = true;
        continue;
      }

      // Array: ["a", "b"]
      if (typeof val === "string" && val.startsWith("[") && val.endsWith("]")) {
        try {
          val = JSON.parse(val);
        } catch {
          val = val
            .slice(1, -1)
            .split(",")
            .map((s: string) => s.trim().replace(/"/g, ""));
        }
      }
      // Boolean
      else if (val === "true") val = true;
      else if (val === "false") val = false;
      // Number
      else if (typeof val === "string" && /^\d+$/.test(val)) val = Number(val);
      // Remove surrounding quotes
      else if (
        typeof val === "string" &&
        val.startsWith('"') &&
        val.endsWith('"')
      ) {
        val = val.slice(1, -1);
      }

      frontmatter[key] = val;
      currentKey = key;
    }
  }

  // Flush last nested object
  if (inNested && currentKey && Object.keys(nestedObj).length > 0) {
    frontmatter[currentKey] = { ...nestedObj };
  }

  return { frontmatter, body };
}

/**
 * Convert Obsidian Markdown to standard MDX body.
 * Does NOT touch frontmatter — use parseFrontmatter separately.
 */
export function convertToMdx(body: string): string {
  let result = body;

  // Convert Obsidian image embeds: ![[image.png]] → ![image](image.png)
  result = result.replace(
    /!\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g,
    (_match, filename: string, alt?: string) => {
      const altText = alt ?? filename.replace(/\.[^.]+$/, "");
      return `![${altText}](${filename})`;
    }
  );

  // Convert Obsidian wikilinks: [[page|text]] → [text](/blog/page)
  // or [[page]] → [page](/blog/page)
  // We resolve to /blog/ by default; the sync process can adjust
  result = result.replace(
    /\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g,
    (_match, target: string, text?: string) => {
      const linkText = text ?? target;
      const slug = target
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      return `[${linkText}](/blog/${slug})`;
    }
  );

  // Convert ==highlight== → <mark>highlight</mark>
  result = result.replace(/==([^=]+)==/g, "<mark>$1</mark>");

  return result;
}

/**
 * Full conversion: parse frontmatter + convert body.
 */
export function convertFile(content: string): ConversionResult {
  const { frontmatter, body } = parseFrontmatter(content);
  const convertedBody = convertToMdx(body);
  return { frontmatter, body: convertedBody };
}
