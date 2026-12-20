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

  it('is a cloud ballerina in every state: tutu, bow and slippers over the cloud body', () => {
    for (const state of STATES) {
      const { container, unmount } = render(<Mascot state={state} />);
      for (const part of ['body', 'tutu', 'bow', 'slippers']) {
        expect(container.querySelector(`[data-part="${part}"]`), `${part} in ${state}`).not.toBeNull();
      }
      expect(container.querySelectorAll('[data-part="arm"]').length).toBe(2);
      unmount();
    }
  });

  it('keeps every color a design token', () => {
    for (const state of STATES) {
      const { container, unmount } = render(<Mascot state={state} />);
      expect(container.innerHTML).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(/);
      unmount();
    }
  });
});
