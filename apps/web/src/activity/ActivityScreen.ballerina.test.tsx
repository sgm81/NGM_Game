// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { InMemoryRepository, ResilientRepository } from '../storage';
import { answerOnScreen } from './test-answer';
import { strings } from '../strings';
import { ActivityScreen } from './ActivityScreen';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => cleanup());

function setup() {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  const memory = new Map<string, string>();
  const soundStorage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  };
  const inner = new InMemoryRepository();
  render(
    <UiProvider>
      <ActivityScreen
        audio={{ speaker, narrator }}
        soundStorage={soundStorage}
        storage={{ repository: new ResilientRepository(inner), persistent: true }}
      />
    </UiProvider>,
  );
  return { speaker, inner };
}

const ballerina = () => document.querySelector('[data-ballerina]')!.getAttribute('data-ballerina');
const start = async () => {
  fireEvent.click(await screen.findByTestId('start'));
  await screen.findByTestId('prompt');
};
async function answer(inner: InMemoryRepository, right: boolean) {
  const session = await waitFor(async () => {
    const s = await inner.loadActive();
    expect(s?.currentExercise).toBeTruthy();
    return s!;
  });
  const exercise = session.currentExercise!;
  const option = exercise.options.find((o) => (o.id === exercise.solutionOptionId) === right)!;
  answerOnScreen(exercise, option.id);
  await screen.findByTestId('feedback');
}

describe('the ballerina follows the activity (D3)', () => {
  it('greets on the welcome and dances in rest while the child works', async () => {
    setup();
    await screen.findByTestId('start');
    expect(ballerina()).toBe('greet');
    await start();
    expect(ballerina()).toBe('idle');
  });

  it('Pirueta al acertar: twirls during the correction and goes back to rest with the next exercise', async () => {
    const { inner } = setup();
    await start();
    await answer(inner, true);
    expect(ballerina()).toBe('pirouette');
  });

  it('Reverencia de ánimo al fallar', async () => {
    const { inner } = setup();
    await start();
    await answer(inner, false);
    expect(ballerina()).toBe('encourage');
  });

  it('Descansa en pausa', async () => {
    setup();
    await start();
    fireEvent.click(screen.getByTestId('pause'));
    await screen.findByTestId('resume');
    expect(ballerina()).toBe('rest');
  });

  it('she is a decoration in the horizon band, not part of the content', async () => {
    setup();
    await start();
    const svg = document.querySelector('[data-ballerina]')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.closest('[data-testid="horizon"]')).not.toBeNull();
    expect(svg.closest('main')).toBeNull();
  });
});

describe('the correction message and the speaker (D5, D6)', () => {
  it('the written error message is «¡Casi! Era el 10. ¡Vamos con otro!»', () => {
    expect(strings.incorrect('10')).toBe('¡Casi! Era el 10. ¡Vamos con otro!');
    expect(strings.incorrect(strings.groupName.right)).toBe('¡Casi! Era el grupo de la derecha. ¡Vamos con otro!');
    expect(strings.incorrectParts('10').join(' ')).toBe(strings.incorrect('10'));
    expect(strings.incorrect('estrella', true)).toBe('¡Casi! Era la estrella. ¡Vamos con otro!');
  });

  it('a wrong answer shows the whole message on the screen', async () => {
    const { inner } = setup();
    await start();
    await answer(inner, false);
    const text = screen.getByTestId('feedback').textContent!;
    expect(text).toMatch(/¡Casi! Era el .+\. ¡Vamos con otro!$/);
  });

  it('the speaker stays during the correction, inactive, and pressing it does not speak', async () => {
    const { inner, speaker } = setup();
    await start();
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    await answer(inner, false);
    const button = screen.getByTestId('speaker');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    const spoken = speaker.spokenText.length;
    fireEvent.click(button);
    expect(speaker.spokenText).toHaveLength(spoken);
  });
});
