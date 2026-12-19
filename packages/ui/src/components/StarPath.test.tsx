import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StarPath } from './StarPath';

const lit = (c: HTMLElement) => c.querySelectorAll('[data-lit="true"]').length;

describe('StarPath', () => {
  it('lights half of the path at 300 of 600 seconds and reports it as a progressbar', () => {
    const { container } = render(<StarPath elapsedMs={300_000} totalMs={600_000} label="Tiempo" />);
    const bar = screen.getByRole('progressbar', { name: 'Tiempo' });
    expect(bar.getAttribute('aria-valuenow')).toBe('300');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('600');
    expect(lit(container)).toBe(5);
    expect(container.querySelectorAll('[data-lit]').length).toBe(10);
    expect(screen.getByTestId('star-path-fill').style.width).toBe('50%');
  });

  it('starts dark, ends fully lit and has no visible numbers', () => {
    const start = render(<StarPath elapsedMs={0} totalMs={600_000} label="Tiempo" />);
    expect(lit(start.container)).toBe(0);
    expect(start.container.textContent).toBe('');
    start.unmount();
    const end = render(<StarPath elapsedMs={600_000} totalMs={600_000} label="Tiempo" />);
    expect(lit(end.container)).toBe(10);
  });
});
