import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StarPath } from './StarPath';

describe('StarPath', () => {
  it('fills half of the trail at 300 of 600 seconds and reports it as a progressbar', () => {
    render(<StarPath elapsedMs={300_000} totalMs={600_000} label="Tiempo" />);
    const bar = screen.getByRole('progressbar', { name: 'Tiempo' });
    expect(bar.getAttribute('aria-valuenow')).toBe('300');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('600');
    expect(bar.getAttribute('data-progress')).toBe('0.500');
    expect(screen.getByTestId('star-path-fill').style.width).toBe('50%');
    expect(screen.getByTestId('star-path-comet').style.left).toBe('50%');
  });

  it('starts empty, ends full and shows no numbers or scoring stars', () => {
    const start = render(<StarPath elapsedMs={0} totalMs={600_000} label="Tiempo" />);
    expect(screen.getByTestId('star-path-fill').style.width).toBe('0%');
    expect(start.container.textContent).toBe('');
    expect(start.container.querySelectorAll('svg').length).toBe(1); // only the comet
    start.unmount();
    render(<StarPath elapsedMs={600_000} totalMs={600_000} label="Tiempo" />);
    expect(screen.getByTestId('star-path-fill').style.width).toBe('100%');
  });
});
