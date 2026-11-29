import { Link } from 'react-router-dom';
import { InlineText } from '@yukti/ui';

// Shared internal-link renderer for [label](href) markdown inside CMS text.
// Used by blog post bodies and by page-copy fields that allow links.
export const RouterLink = ({ to, children }: { to: string; children?: React.ReactNode }) => (
  <Link to={to}>{children}</Link>
);

// Renders CMS text with inline links enabled. Plain text renders exactly as
// before (no wrapper elements), so existing page copy is visually unchanged.
export function LinkedText({ text }: { text: string }) {
  return <InlineText text={text} internalLink={RouterLink} />;
}
