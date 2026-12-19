import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { stubReducedMotion } from '../test-setup';
import { Sparkles, SPARKLE_COUNT, SPARKLES_TOTAL_MS } from './Sparkles';
import { CELEBRATION_MS } from '../tokens';

beforeAll(() => stubReducedMotion(false));

describe('Sparkles', () => {
  it('renders at most 12 decorative particles', () => {
    const { container } = render(<Sparkles />);
    const root = container.querySelector('[data-testid="sparkles"]')!;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('[data-sparkle]').length).toBe(SPARKLE_COUNT);
    expect(SPARKLE_COUNT).toBeLessThanOrEqual(12);
  });

  it('never lasts longer than the celebration budget', () => {
    expect(SPARKLES_TOTAL_MS).toBeLessThanOrEqual(1200);
    expect(CELEBRATION_MS).toBe(1200);
  });
});
