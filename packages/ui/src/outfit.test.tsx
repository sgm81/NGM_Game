import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ballerina, Mascot, ItemArt, OutfitProvider, OUTFIT_ART_IDS, type BallerinaState, type MascotState } from './index';

const BALLERINA_STATES: BallerinaState[] = ['idle', 'greet', 'pirouette', 'encourage', 'rest', 'celebrate'];
const MASCOT_STATES: MascotState[] = ['greet', 'wait', 'celebrate', 'encourage', 'rest'];

describe('outfit art', () => {
  it('every item has a picture for the dressing room', () => {
    for (const id of OUTFIT_ART_IDS) {
      const { container, unmount } = render(<ItemArt id={id} />);
      expect(container.querySelector(`[data-item-art="${id}"]`), id).not.toBeNull();
      unmount();
    }
  });

  it('the ballerina wears her items in every state and stays decorative', () => {
    for (const state of BALLERINA_STATES) {
      const { container, unmount } = render(
        <OutfitProvider outfit={{ tutu: 'tutu-violet', slippers: 'slippers-gold', hair: 'hair-flowers' }}>
          <Ballerina state={state} />
        </OutfitProvider>,
      );
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(container.querySelector('[data-part="hair-flowers"]'), state).not.toBeNull();
      expect(container.innerHTML).toContain('var(--color-dusk-2)');
      expect(container.innerHTML).toContain('var(--color-gold)');
      unmount();
    }
  });

  it('Nubo wears the tiara and the bow in every state', () => {
    for (const state of MASCOT_STATES) {
      const { container, unmount } = render(
        <OutfitProvider outfit={{ bow: 'bow-mint', crown: 'crown-tiara' }}>
          <Mascot state={state} />
        </OutfitProvider>,
      );
      expect(container.querySelector('[data-part="tiara"]'), state).not.toBeNull();
      expect(container.querySelector('[data-part="bow"]')!.innerHTML).toContain('var(--color-mint)');
      unmount();
    }
  });

  it('without a provider she keeps the base look', () => {
    const { container } = render(<Ballerina state="idle" />);
    expect(container.querySelector('[data-part="hair-flowers"]')).toBeNull();
    expect(container.querySelector('[data-part="hair-star"]')).toBeNull();
    const nubo = render(<Mascot state="wait" />);
    expect(nubo.container.querySelector('[data-part="tiara"]')).toBeNull();
  });

  it('adds no animation of its own', () => {
    const { container } = render(
      <OutfitProvider outfit={{ hair: 'hair-star', crown: 'crown-star' }}>
        <Ballerina state="idle" />
        <Mascot state="wait" />
      </OutfitProvider>,
    );
    expect(container.querySelector('[data-part="hair-star"] animate, [data-part="crown-star"] animate')).toBeNull();
    expect(container.innerHTML).not.toMatch(/<animate/);
  });
});
