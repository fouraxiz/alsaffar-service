/**
 * Helpers for rendering rich-text HTML saved by the ERP CMS editor without
 * exposing raw `<p>` / `<strong>` tags as plain text on the public website.
 */

const HTML_TAG_RE = /<[a-z][\s\S]*>/i;

export function isHtml(value?: string | null): boolean {
  return Boolean(value && HTML_TAG_RE.test(value));
}

/**
 * Strip dangerous tags and inline event handlers while keeping formatting tags
 * (`<p>`, `<strong>`, `<em>`, `<ul>`, `<ol>`, `<li>`, `<br>`, `<a>`, headings).
 */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form|input|button)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1="#"');
}

/**
 * Convert HTML into clean single-line plain text (for `<PageBanner subtitle>` and `<meta>`).
 */
export function stripHtml(value?: string | null): string {
  if (!value) return '';
  if (!HTML_TAG_RE.test(value)) return value.trim();
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6])>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
