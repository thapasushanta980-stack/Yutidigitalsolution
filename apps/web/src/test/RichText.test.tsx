import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { InlineText, linkKind, parseInlineLinks } from '@yukti/ui';
import { PostBody } from '../pages/BlogPost.js';

describe('linkKind', () => {
  it('accepts internal paths, https, mailto and tel', () => {
    expect(linkKind('/contact')).toBe('internal');
    expect(linkKind('/blog/my-post?x=1#top')).toBe('internal');
    expect(linkKind('https://example.com/page')).toBe('external');
    expect(linkKind('mailto:hello@yuktids.com')).toBe('email');
    expect(linkKind('tel:+9779812345678')).toBe('phone');
  });
  it('rejects unsafe or malformed addresses', () => {
    expect(linkKind('javascript:alert(1)')).toBeNull();
    expect(linkKind('data:text/html,x')).toBeNull();
    expect(linkKind('http://example.com')).toBeNull();
    expect(linkKind('//evil.example')).toBeNull();
    expect(linkKind('ftp://example.com')).toBeNull();
    expect(linkKind('not a url')).toBeNull();
  });
});

describe('parseInlineLinks', () => {
  it('splits text around links and leaves disallowed markdown literal', () => {
    expect(parseInlineLinks('See [our work](/work) and [a report](https://example.com/r).')).toEqual([
      { type: 'text', text: 'See ' },
      { type: 'link', label: 'our work', href: '/work' },
      { type: 'text', text: ' and ' },
      { type: 'link', label: 'a report', href: 'https://example.com/r' },
      { type: 'text', text: '.' },
    ]);
    expect(parseInlineLinks('bad [click](javascript:alert(1)) end')).toEqual([
      { type: 'text', text: 'bad [click](javascript:alert(1)) end' },
    ]);
    expect(parseInlineLinks('plain paragraph')).toEqual([{ type: 'text', text: 'plain paragraph' }]);
  });
});

describe('InlineText', () => {
  it('renders external links in a new tab with noopener', () => {
    render(<InlineText text="Read [the study](https://example.com/s) now" />);
    const a = screen.getByRole('link', { name: 'the study' });
    expect(a).toHaveAttribute('href', 'https://example.com/s');
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  });
  it('renders internal links without target when no router link is given', () => {
    render(<InlineText text="Go to [contact](/contact)" />);
    const a = screen.getByRole('link', { name: 'contact' });
    expect(a).toHaveAttribute('href', '/contact');
    expect(a).not.toHaveAttribute('target');
  });
});

describe('blog PostBody', () => {
  it('renders internal links through the router link inside paragraphs and lists', () => {
    render(
      <MemoryRouter>
        <PostBody content={'Read [about us](/about) first.\n\n- See [services](/services)\n- Plain item'} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'about us' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'services' })).toHaveAttribute('href', '/services');
    expect(screen.getByText('Plain item')).toBeInTheDocument();
  });
  it('keeps disallowed link markdown as plain text', () => {
    render(
      <MemoryRouter>
        <PostBody content="Try [this](javascript:alert(1)) link." />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText(/javascript:alert/)).toBeInTheDocument();
  });
});
