import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { LinkedText } from '../components/Inline.js';
import { SectionHeader } from '../components/SectionHeader.js';

// Page-copy fields that allow links render [text](href) as anchors; every
// other field keeps rendering the same plain text as before.
describe('page copy links', () => {
  it('renders an internal link with the site router', () => {
    render(
      <MemoryRouter>
        <p className="lead">
          <LinkedText text={'Talk to us on the [contact page](/contact) today.'} />
        </p>
      </MemoryRouter>,
    );
    const a = screen.getByRole('link', { name: 'contact page' });
    expect(a.getAttribute('href')).toBe('/contact');
    expect(a.closest('.lead')).not.toBeNull();
  });

  it('renders external links in a new tab with noopener', () => {
    render(
      <MemoryRouter>
        <LinkedText text={'Read the [Meta guide](https://www.facebook.com/business/ads) first.'} />
      </MemoryRouter>,
    );
    const a = screen.getByRole('link', { name: 'Meta guide' });
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toContain('noopener');
  });

  it('leaves plain text and unsafe addresses visually unchanged', () => {
    const { container } = render(
      <MemoryRouter>
        <LinkedText text={'Plain sentence. [not a link](javascript:alert(1)) stays text.'} />
      </MemoryRouter>,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toBe('Plain sentence. [not a link](javascript:alert(1)) stays text.');
  });

  it('works through SectionHeader intro without changing the heading', () => {
    render(
      <MemoryRouter>
        <SectionHeader eyebrow="Eyebrow" title="Plain title" intro={<LinkedText text={'Intro with [link](/services).'} />} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: 'Plain title' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'link' }).getAttribute('href')).toBe('/services');
  });
});
