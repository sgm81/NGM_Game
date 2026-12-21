// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DiplomaArt, type DiplomaMotif } from './index';

afterEach(cleanup);
const motifs: DiplomaMotif[] = ['counting', 'comparison', 'addition', 'shapes', 'series', 'letters', 'sounds', 'activities', 'streak'];

describe('DiplomaArt', () => {
  it('draws every motif and tier with tokens only and no readable text', () => {
    for (const motif of motifs) {
      for (const tier of [1, 2, 3, 7]) {
        const { container, unmount } = render(<DiplomaArt motif={motif} tier={tier} />);
        const html = container.innerHTML;
        expect(html, `${motif} ${tier}`).not.toMatch(/#[0-9a-f]{3,8}|rgb\(/i);
        expect(container.querySelector('text')).toBeNull();
        expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
        unmount();
      }
    }
  });
  it('draws a locked silhouette', () => {
    const { container } = render(<DiplomaArt motif="streak" tier={3} locked />);
    expect(container.querySelector('[data-locked="true"]')).not.toBeNull();
  });
});
