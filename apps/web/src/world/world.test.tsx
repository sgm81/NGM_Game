// @vitest-environment jsdom
import { phraseText, worldPhrase } from '@nubo/audio-engine';
import { WORLD_DAILY_MS, WORLD_SESSION_MS, type WorldAccessConfig } from '@nubo/world-engine';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository, type StorageHandle } from '../storage';
import { MIN, NOON, TODAY, advance, device, goTo, openWorld, renderEntry, rig, tickSeconds } from './test-helpers';
import { world } from './strings';
import { USAGE_KEY } from './usage-store';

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
beforeEach(() => {
  // Only the world's one-second tick is faked; everything else keeps real time.
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
});
afterEach(() => {
  vi.useRealTimers();
  cleanup();
  window.location.hash = '';
});

describe('the circus corner: access (RF17)', () => {
  it('Cerrado antes de practicar: the link is closed, says why, and records nothing', async () => {
    const { handle } = await device({ completedAt: null });
    const r = rig();
    renderEntry(handle, r);
    const link = await screen.findByTestId('world-link');
    expect(link.getAttribute('data-state')).toBe('closed');
    expect(link.querySelector('[data-icon="lock"]')).not.toBeNull();
    fireEvent.click(link);
    expect(screen.getByTestId('world-link-hint').textContent).toBe(world.closed['needs-activity']);
    expect(r.speaker.spokenText).toContain(phraseText(worldPhrase('needs-activity')));
    expect(window.location.hash).toBe('');
    expect(screen.queryByTestId('world')).toBeNull();
    expect(r.memory.has(USAGE_KEY)).toBe(false);
  });

  it('Abierto al completar la actividad: the finish screen and the welcome of that day offer the way in', async () => {
    const { handle } = await device();
    renderEntry(handle, rig());
    await screen.findByTestId('finished');
    const finishLink = await screen.findByTestId('world-link');
    await waitFor(() => expect(finishLink.getAttribute('data-state')).toBe('open'));
    expect(finishLink.getAttribute('href')).toBe('#/mundo');
    fireEvent.click(screen.getByTestId('start-another'));
    await screen.findByTestId('start');
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('open');
  });

  it('a completed activity of another day does not open it', async () => {
    const { handle } = await device({ completedAt: '2026-03-01T10:10:00.000Z' });
    renderEntry(handle, rig());
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('closed');
  });

  it('Sin acceso durante un ejercicio, la pausa ni el diagnóstico', async () => {
    const { handle } = await device({ completedAt: null });
    // a fresh profile: the first thing offered is the assessment
    const fresh: StorageHandle = { ...handle, assessment: new ResilientRepository(new InMemoryAssessmentRepository(new InMemoryRepository())) };
    renderEntry(fresh, rig());
    await screen.findByTestId('assessment-start');
    expect(screen.queryByTestId('world-link')).toBeNull();
  });

  it('Dirección directa sin actividad: shows the reason and Volver, never the play space', async () => {
    const { handle } = await device({ completedAt: null });
    const r = rig();
    await openWorld(r, handle);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('closed');
    expect(screen.getByTestId('world-closed').textContent).toContain(world.closed['needs-activity']);
    expect(screen.queryByTestId('world-ballerina')).toBeNull();
    expect(screen.queryByTestId('world-prop-drum')).toBeNull();
    expect(r.speaker.spokenText).toContain(phraseText(worldPhrase('needs-activity')));
    fireEvent.click(screen.getByTestId('world-back'));
    await waitFor(() => expect(screen.queryByTestId('world')).toBeNull());
    expect(r.memory.has(USAGE_KEY)).toBe(false);
  });

  it('another configuration changes who gets in without touching the screens', async () => {
    const weekdays: WorldAccessConfig = { requireActivity: true, days: [0] }; // Mondays only; 2 March 2026 is a Monday
    const a = await device();
    renderEntry(a.handle, rig(), weekdays);
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('open');
    cleanup();
    const tuesday = rig(NOON + 24 * 60 * MIN);
    const b = await device({ completedAt: '2026-03-03T10:10:00.000Z' });
    renderEntry(b.handle, tuesday, weekdays);
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('closed');
    fireEvent.click(screen.getByTestId('world-link'));
    expect(screen.getByTestId('world-link-hint').textContent).toBe(world.closed['day-closed']);
    cleanup();
    const free = await device({ completedAt: null });
    renderEntry(free.handle, rig(), { requireActivity: false, days: [0, 1, 2, 3, 4, 5, 6] });
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('open');
  });

  it('closes again when the day turns over', async () => {
    const { handle } = await device();
    const r = rig();
    renderEntry(handle, r);
    expect((await screen.findByTestId('world-link')).getAttribute('data-state')).toBe('open');
    r.clock.ms += 24 * 60 * MIN;
    await goTo('#/familia'); // any address change reads the day again
    await goTo('');
    await waitFor(() => expect(screen.getByTestId('world-link').getAttribute('data-state')).toBe('closed'));
  });
});

describe('the circus corner: play (RF17)', () => {
  it('Bienvenida hablada, poses de la bailarina, Nubo y los objetos', async () => {
    const { handle } = await device();
    const r = rig();
    await openWorld(r, handle);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('playing');
    expect(r.speaker.spokenText[0]).toBe('Este es tu rincón del circo. ¡Toca lo que quieras!');

    const poses: string[] = [];
    for (let i = 0; i < 5; i++) {
      fireEvent.click(screen.getByTestId('world-ballerina'));
      poses.push(screen.getByTestId('world-ballerina').getAttribute('data-pose')!);
    }
    expect(poses).toEqual(['pirouette', 'celebrate', 'greet', 'encourage', 'pirouette']);
    expect(screen.getByTestId('world-ballerina').getAttribute('data-taps')).toBe('5');

    fireEvent.click(screen.getByTestId('world-nubo'));
    expect(screen.getByTestId('world-nubo').getAttribute('data-taps')).toBe('1');
    expect(document.querySelector('[data-mascot="celebrate"]')).not.toBeNull();

    fireEvent.click(screen.getByTestId('world-prop-drum'));
    fireEvent.click(screen.getByTestId('world-prop-bell'));
    fireEvent.click(screen.getByTestId('world-prop-balloons'));
    fireEvent.click(screen.getByTestId('world-prop-balloons'));
    expect(r.effects.played).toEqual(['drum', 'bell', 'pop', 'pop']);
    expect(screen.getByTestId('world-prop-balloons').getAttribute('data-taps')).toBe('2');
    for (const id of ['drum', 'bell', 'balloons']) expect(screen.getByTestId(`world-prop-${id}`).getAttribute('aria-label')).toBe(world.prop[id as 'drum']);
  });

  it('every control is a named button and nothing leads outside, takes text or sells', async () => {
    const { handle } = await device();
    await openWorld(rig(), handle);
    const area = screen.getByTestId('world-area');
    expect(area.querySelectorAll('a, form, input, textarea, iframe, [href]')).toHaveLength(0);
    for (const button of area.querySelectorAll('button')) {
      expect((button.getAttribute('aria-label') ?? button.textContent ?? '').trim().length).toBeGreaterThan(0);
    }
  });

  it('Lo equipado se ve: the ballerina wears what was bought', async () => {
    const { handle } = await device();
    await handle.wardrobe!.addPurchase({ id: 'p1', learnerId: 'local', itemId: 'slippers-violet', price: 8, at: '2026-03-02T11:00:00.000Z' });
    await handle.wardrobe!.saveWardrobe({ learnerId: 'local', equipped: { slippers: 'slippers-violet' } });
    await openWorld(rig(), handle);
    await waitFor(() => expect(document.querySelector('[data-testid="world-ballerina"] [data-part="legs"]')?.innerHTML).toContain('var(--color-dusk-2)'));
  });

  it('Estrellas intactas: playing a whole visit does not change the ledger', async () => {
    const { handle } = await device({ hits: 6 });
    const r = rig();
    await openWorld(r, handle);
    const before = (await handle.repository.loadAttempts('local')).length;
    for (const id of ['drum', 'bell', 'balloons']) fireEvent.click(screen.getByTestId(`world-prop-${id}`));
    fireEvent.click(screen.getByTestId('world-nubo'));
    fireEvent.click(screen.getByTestId('world-ballerina'));
    await advance(r, WORLD_SESSION_MS);
    expect((await handle.repository.loadAttempts('local')).length).toBe(before);
    expect(await handle.wardrobe!.loadPurchases()).toEqual([]);
  });

  it('Sin sonido: nothing sounds, the props still answer, and the choice is kept for the activity screen', async () => {
    const { handle } = await device();
    const r = rig();
    const saved = new Map<string, string>();
    renderEntry(handle, r, undefined, { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => void saved.set(k, v) });
    fireEvent.click(await screen.findByTestId('start-another'));
    await screen.findByTestId('start');
    await goTo('#/mundo');
    await screen.findByTestId('world-prop-drum');
    fireEvent.click(screen.getByTestId('world-sound-toggle'));
    expect(saved.get('nubo.sound')).toBe('off');
    const said = r.speaker.spokenText.length;
    fireEvent.click(screen.getByTestId('world-prop-drum'));
    expect(r.effects.played).toEqual([]);
    expect(r.speaker.spokenText.length).toBe(said);
    expect(screen.getByTestId('world-prop-drum').getAttribute('data-taps')).toBe('1');
    fireEvent.click(screen.getByTestId('world-back'));
    await waitFor(() => expect(screen.queryByTestId('world')).toBeNull());
    expect(screen.getByTestId('sound-toggle').getAttribute('aria-pressed')).toBe('false');
  });
});

describe('the circus corner: the visit has an end (RF17)', () => {
  it('Aviso al final, final natural con despedida, y Volver a la bienvenida', async () => {
    const { handle } = await device();
    const r = rig();
    await openWorld(r, handle);
    expect(screen.queryByTestId('world-winding')).toBeNull();
    r.speaker.finish(); // the welcome has been read
    await advance(r, WORLD_SESSION_MS - 30_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('winding-down');
    expect(screen.getByTestId('world-winding').textContent).toBe(world.windingDown);
    await waitFor(() => expect(r.speaker.spokenText).toContain(world.windingDown));
    expect(document.querySelector('[data-mascot="rest"]')).not.toBeNull();
    expect(screen.getByTestId('world-prop-drum')).toBeTruthy(); // still playable
    expect(screen.getByTestId('world-time').getAttribute('aria-valuenow')).toBe(String(WORLD_SESSION_MS / 1000 - 30));

    await advance(r, 30_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('over');
    expect(screen.getByTestId('world-goodbye').textContent).toContain(world.goodbyeTitle);
    expect(r.speaker.spokenText.at(-1)).toBe('¡Qué rato tan bonito! Hasta pronto.');
    expect(screen.queryByTestId('world-ballerina')).toBeNull();
    expect(screen.queryByTestId('world-prop-drum')).toBeNull();
    expect(screen.getAllByTestId('world-back')).toHaveLength(1);
    // the visit cannot be extended: more time does not bring the game back
    await advance(r, 60_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('over');
    expect(JSON.parse(r.memory.get(USAGE_KEY)!)).toEqual({ day: TODAY, usedMs: WORLD_SESSION_MS });

    fireEvent.click(screen.getByTestId('world-back'));
    await waitFor(() => expect(screen.queryByTestId('world')).toBeNull());
    expect(screen.getByTestId('finished')).toBeTruthy(); // the screen she came from
    expect(JSON.parse(r.memory.get(USAGE_KEY)!).usedMs).toBe(WORLD_SESSION_MS);
  });

  it('Salir antes: Volver at 90 seconds charges 90 seconds, no more', async () => {
    const { handle } = await device();
    const r = rig();
    await openWorld(r, handle);
    await advance(r, 90_000);
    fireEvent.click(screen.getByTestId('world-back'));
    await waitFor(() => expect(screen.queryByTestId('world')).toBeNull());
    expect(JSON.parse(r.memory.get(USAGE_KEY)!)).toEqual({ day: TODAY, usedMs: 90_000 });
    expect(r.speaker.cancels).toBeGreaterThan(0);
  });

  it('Un segundo rato el mismo día: the next visit lasts what is left, and then the day is over', async () => {
    const { handle } = await device();
    const r = rig();
    r.usage.save({ day: TODAY, usedMs: 7 * MIN });
    await openWorld(r, handle);
    expect(screen.getByTestId('world-time').getAttribute('aria-valuemax')).toBe(String(3 * 60));
    await advance(r, 3 * MIN);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('over');
    expect(r.usage.load()).toEqual({ day: TODAY, usedMs: WORLD_DAILY_MS });
    fireEvent.click(screen.getByTestId('world-back'));
    await waitFor(() => expect(screen.queryByTestId('world')).toBeNull());
    const link = await screen.findByTestId('world-link');
    await waitFor(() => expect(link.getAttribute('data-state')).toBe('closed'));
    fireEvent.click(link);
    expect(screen.getByTestId('world-link-hint').textContent).toBe(world.closed.rested);
  });

  it('El reloj no se para: a visit left hidden for 6 minutes is over on return', async () => {
    const { handle } = await device();
    const r = rig();
    await openWorld(r, handle);
    r.clock.ms += 6 * MIN; // nothing ticked while the tab was hidden
    await tickSeconds(1);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('over');
  });

  it('the text on screen is the text that is said', () => {
    for (const reason of ['needs-activity', 'day-closed', 'rested'] as const) expect(world.closed[reason]).toBe(phraseText(worldPhrase(reason)));
    expect(world.windingDown).toBe(phraseText(worldPhrase('winding-down')));
    expect(`${world.goodbyeTitle} ${world.goodbyeText}`).toBe(phraseText(worldPhrase('goodbye')));
  });
});
