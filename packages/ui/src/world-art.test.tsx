import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PropArt, WORLD_PROP_IDS } from './index';

describe('world art (RF17)', () => {
  it('draws every prop, decorative, with tokens only', () => {
    expect(WORLD_PROP_IDS).toEqual(['drum', 'bell', 'balloons']);
    for (const id of WORLD_PROP_IDS) {
      const { container, unmount } = render(<PropArt id={id} />);
      const svg = container.querySelector(`[data-prop-art="${id}"]`)!;
      expect(svg, id).not.toBeNull();
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.querySelectorAll('path, ellipse, circle, rect').length).toBeGreaterThan(5);
      expect(svg.innerHTML).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
      expect(svg.innerHTML).toContain('var(--color-');
      unmount();
    }
  });
});
