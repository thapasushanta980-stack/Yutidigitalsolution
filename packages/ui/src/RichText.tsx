import type { ComponentType, ReactNode } from 'react';
import { Fragment } from 'react';

// Inline markdown links: [label](href). Each app keeps handling its own block
// structure (blank lines, "## " headings, "- " lists); this renders links
// inside a single text block and is shared by the public site and the CMS
// preview so both show the same thing.

export type LinkKind = 'internal' | 'external' | 'email' | 'phone';

// Same address rules as scripts/cms/publish-guard.mjs (OK_URL): external links
// must be https, internal links are site paths, plus mailto: and tel:.
// Anything else stays literal text, so a markdown link can never smuggle in a
// javascript:/data: address.
const INTERNAL = /^\/(?!\/)[A-Za-z0-9._~/%#?=&-]*$/;
const EXTERNAL = /^https:\/\/[^\s<>"']+$/;
const EMAIL = /^mailto:[^\s<>"']+$/;
const PHONE = /^tel:[+0-9() -]+$/;

export function linkKind(href: string): LinkKind | null {
  if (INTERNAL.test(href)) return 'internal';
  if (EXTERNAL.test(href)) return 'external';
  if (EMAIL.test(href)) return 'email';
  if (PHONE.test(href)) return 'phone';
  return null;
}

const LINK_RE = /\[([^\]\n]+)\]\(([^\s()]+)\)/g;

export type InlineToken =
  | { type: 'text'; text: string }
  | { type: 'link'; label: string; href: string };

export function parseInlineLinks(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let last = 0;
  LINK_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = LINK_RE.exec(text)) !== null) {
    const [full, label, href] = m;
    if (!linkKind(href)) continue; // disallowed address: leave the markdown as literal text
    if (m.index > last) tokens.push({ type: 'text', text: text.slice(last, m.index) });
    tokens.push({ type: 'link', label, href });
    last = m.index + full.length;
  }
  if (last < text.length) tokens.push({ type: 'text', text: text.slice(last) });
  return tokens;
}

export type InternalLinkComponent = ComponentType<{
  to: string;
  className?: string;
  children?: ReactNode;
}>;

export function InlineText({
  text,
  internalLink: Internal,
}: {
  text: string;
  internalLink?: InternalLinkComponent;
}) {
  return (
    <>
      {parseInlineLinks(text).map((token, i) => {
        if (token.type === 'text') return <Fragment key={i}>{token.text}</Fragment>;
        const kind = linkKind(token.href)!;
        if (kind === 'internal') {
          if (Internal) return <Internal key={i} to={token.href}>{token.label}</Internal>;
          return <a key={i} href={token.href}>{token.label}</a>;
        }
        if (kind === 'external') {
          return (
            <a key={i} href={token.href} target="_blank" rel="noopener noreferrer">
              {token.label}
            </a>
          );
        }
        // mailto: / tel:
        return <a key={i} href={token.href}>{token.label}</a>;
      })}
    </>
  );
}
