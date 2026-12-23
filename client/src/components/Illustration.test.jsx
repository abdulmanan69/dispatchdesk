import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Receipt } from 'lucide-react';
import Illustration from './Illustration.jsx';
import { EmptyState } from './ui.jsx';

describe('Illustration', () => {
  it('draws the scene as a decorative svg that follows the theme', () => {
    const { container } = render(<Illustration scene="fleet" className="w-40" />);
    const svg = container.querySelector('svg.iso');
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('data-scene')).toBe('fleet');
    expect(svg.className.baseVal).toContain('w-40');
    expect(svg.innerHTML).toContain('var(--iso-');
  });

  it('falls back to the desk for a scene that does not exist', () => {
    const { container } = render(<Illustration scene="nope" />);
    expect(container.querySelector('svg.iso').getAttribute('data-scene')).toBe('desk');
  });

  it('two on one page keep separate ids', () => {
    const { container } = render(<><Illustration scene="leads" /><Illustration scene="leads" /></>);
    const ids = [...container.querySelectorAll('[id]')].map((n) => n.id);
    expect(ids.length).toBeGreaterThan(1);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('EmptyState artwork', () => {
  it('shows the illustration that fits its icon', () => {
    const { container, getByText } = render(<EmptyState icon={Receipt} title="No invoices here" />);
    expect(getByText('No invoices here')).toBeTruthy();
    expect(container.querySelector('svg.iso').getAttribute('data-scene')).toBe('invoices');
  });

  it('keeps to a small icon when art is off', () => {
    const { container } = render(<EmptyState icon={Receipt} title="Nothing" art={false} />);
    expect(container.querySelector('svg.iso')).toBeNull();
  });
});
