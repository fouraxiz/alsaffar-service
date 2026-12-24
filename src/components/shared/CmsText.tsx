import { isHtml, sanitizeHtml } from '@/lib/richText';

type CmsTextProps = {
  text: string;
  className?: string;
  as?: 'p' | 'div' | 'span';
};

/**
 * Renders CMS text cleanly: plain text when there are no HTML tags, or sanitized
 * rich HTML when the ERP rich-text editor saved `<p>` / `<strong>` / `<ul>` markup.
 */
export default function CmsText({ text, className = '', as = 'p' }: CmsTextProps) {
  if (!text) return null;

  if (isHtml(text)) {
    const clean = sanitizeHtml(text);
    return (
      <div
        className={`[&_p]:mb-3 [&_p:last-child]:mb-0 [&_strong]:font-bold [&_b]:font-bold [&_ul]:list-disc [&_ul]:ps-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:mb-3 [&_li]:mb-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    );
  }

  const Tag = as;
  return <Tag className={className}>{text}</Tag>;
}
