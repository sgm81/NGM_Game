import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Mascot, type MascotState } from './Mascot';

const STATES: MascotState[] = ['greet', 'wait', 'celebrate', 'encourage', 'rest'];

describe('Mascot', () => {
  it('renders a distinct variant for each of the five states', () => {
    const markup = STATES.map((state) => {
      const { container, unmount } = render(<Mascot state={state} />);
      const html = container.innerHTML;
      unmount();
      return html;
    });
    expect(new Set(markup).size).toBe(5);
  });

  it('is decorative for screen readers', () => {
    const { container } = render(<Mascot state="wait" data-testid="mascot" />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('data-testid')).toBe('mascot');
    expect(svg.getAttribute('data-mascot')).toBe('wait');
  });
});
