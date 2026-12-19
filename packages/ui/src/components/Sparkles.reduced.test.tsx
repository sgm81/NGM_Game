import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { stubReducedMotion } from '../test-setup';
import { Sparkles } from './Sparkles';
import { UiProvider } from './UiProvider';

beforeAll(() => stubReducedMotion(true));

describe('Sparkles with reduced motion', () => {
  it('renders no particles', () => {
    const { container } = render(
      <UiProvider>
        <Sparkles />
      </UiProvider>,
    );
    expect(container.querySelector('[data-testid="sparkles"]')).toBeNull();
    expect(container.querySelector('[data-sparkle]')).toBeNull();
  });
});
