const ALLOWED_HTML_TAGS = new Set(["p", "br", "strong", "b", "em", "i", "u", "h3", "h4", "ul", "ol", "li", "blockquote", "a"]);

export function normalizeFontSize(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 19;
  return Math.min(Math.max(Math.round(parsed), 16), 32);
}

export function normalizeLink(value: unknown) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";

  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString().slice(0, 500);
  } catch {
    return "";
  }
}

export function normalizeImageUrl(value: unknown) {
  const raw = typeof value === "string" ? value.trim() : "";
  return raw.startsWith("/api/uploads?key=") ? raw.slice(0, 500) : "";
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function sanitizeRichContent(value: string) {
  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<[^>]+>/g, (tag) => {
      const match = tag.match(/^<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/i);
      if (!match) return "";
      const [, closing, rawName, attributes] = match;
      const name = rawName.toLowerCase();
      if (!ALLOWED_HTML_TAGS.has(name)) return "";
      if (closing) return `</${name}>`;
      if (name === "br") return "<br />";
      if (name !== "a") return `<${name}>`;

      const href = attributes.match(/href\s*=\s*["']([^"']+)["']/i)?.[1] ?? "";
      const safeHref = normalizeLink(href);
      return safeHref ? `<a href="${escapeAttribute(safeHref)}" target="_blank" rel="noreferrer">` : "";
    });
}
