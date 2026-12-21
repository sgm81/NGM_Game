// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { world } from '../world/strings';
import { MIN, advance, device, goTo, renderEntry, rig } from '../world/test-helpers';
import { InMemoryChallengesRepository, InMemorySettingsRepository, type StorageHandle } from '../storage';
import { settingsText } from '../family/settings-strings';
import { closedFeature } from './strings';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, onchange: null, addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
});
afterEach(() => {
  vi.useRealTimers();
  cleanup();
  window.location.hash = '';
});

/** A device (Monday 2 March 2026, activity done) with settings and challenges, and an adult who opens the panel. */
async function setup(options: { messages?: boolean; sound?: Map<string, string> } = {}) {
  const { handle } = await device();
  const settings = new InMemorySettingsRepository();
  const challenges = new InMemoryChallengesRepository();
  if (options.messages) {
    await challenges.saveMessage({
      id: 'm1', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-03-01', endDay: '2026-03-05',
      createdAt: '2026-03-01T09:00:00.000Z', updatedAt: '2026-03-01T09:00:00.000Z', cancelledAt: null,
    });
  }
  const storage: StorageHandle = { ...handle, settings, challenges };
  const r = rig();
  const memory = options.sound ?? new Map<string, string>();
  const soundStorage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v), removeItem: (k: string) => void memory.delete(k) };
  renderEntry(storage, r, undefined, soundStorage);
  await screen.findByTestId('finished');
  return { storage, settings, r, memory };
}

async function openSettings() {
  await goTo('#/familia/ajustes');
  const question = (await screen.findByTestId('gate-question')).textContent!;
  const [, a, b] = /(\d+) × (\d+)/.exec(question)!;
  fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b)) } });
  fireEvent.click(screen.getByTestId('gate-submit'));
  await screen.findByTestId('settings');
}
const back = () => goTo('');

describe('«Ajustes» (RF11)', () => {
  it('sits behind the adult gate, with Spanish fixed, the cloud note and no features that do not exist', async () => {
    await setup();
    await goTo('#/familia/ajustes');
    expect(screen.queryByTestId('settings')).toBeNull();
    expect(await screen.findByTestId('gate')).toBeTruthy();
    const question = screen.getByTestId('gate-question').textContent!;
    const [, a, b] = /(\d+) × (\d+)/.exec(question)!;
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    await screen.findByTestId('settings');
    expect(screen.getByTestId('tab-ajustes').getAttribute('aria-current')).toBe('page');
    expect(screen.getByTestId('setting-language').textContent).toBe('Español');
    expect(within(screen.getByTestId('settings-language')).queryByRole('combobox')).toBeNull();
    expect(screen.getByTestId('settings-results').textContent).toContain('nube');
    expect(screen.getByTestId('settings-not-yet').textContent).toContain('Club Social');
    expect(screen.queryByTestId('weekly-summary')).toBeNull();
  });

  it('every switch starts as Nubo behaved before: all on, every day, 5 minutes', async () => {
    await setup();
    await openSettings();
    for (const id of ['setting-world-enabled', 'setting-feature-wardrobe', 'setting-feature-diplomas', 'setting-feature-forYou', 'setting-sound-default', 'setting-auto-voice'])
      expect((screen.getByTestId(id) as HTMLInputElement).checked, id).toBe(true);
    expect((screen.getByTestId('setting-weekly-summary') as HTMLInputElement).checked).toBe(false);
    for (let i = 0; i < 7; i++) expect((screen.getByTestId(`setting-day-${i}`) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByTestId('setting-visit-5') as HTMLInputElement).checked).toBe(true);
  });

  it('changes are stored at once', async () => {
    const { settings } = await setup();
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-feature-wardrobe'));
    fireEvent.click(screen.getByTestId('setting-day-2'));
    fireEvent.click(screen.getByTestId('setting-visit-8'));
    await waitFor(async () => {
      const stored = await settings.load('local');
      expect(stored.features.wardrobe).toBe(false);
      expect(stored.world.days).toEqual([0, 1, 3, 4, 5, 6]);
      expect(stored.world.visitMinutes).toBe(8);
    });
  });

  it('Camerino: the button goes, the address says it is closed with a way back, and reopening gives everything back', async () => {
    const { storage } = await setup();
    await storage.wardrobe!.addPurchase({ id: 'p1', itemId: 'tiara', price: 0, boughtAt: '2026-03-02T11:00:00.000Z' } as never);
    expect(await screen.findByTestId('wardrobe-link')).toBeTruthy();
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-feature-wardrobe'));
    await back();
    expect(screen.queryByTestId('wardrobe-link')).toBeNull();
    await goTo('#/camerino');
    expect(screen.getByTestId('feature-closed').getAttribute('data-feature')).toBe('wardrobe');
    expect(screen.getByRole('status').textContent).toBe(closedFeature.text.wardrobe);
    expect(screen.queryByTestId('wardrobe')).toBeNull();
    fireEvent.click(screen.getByTestId('feature-closed-back'));
    expect(window.location.hash).toBe('');
    expect(screen.queryByTestId('feature-closed')).toBeNull();
    // nothing was lost
    expect(await storage.wardrobe!.loadPurchases()).toHaveLength(1);
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-feature-wardrobe'));
    await back();
    expect(await screen.findByTestId('wardrobe-link')).toBeTruthy();
    await goTo('#/camerino');
    expect(await screen.findByTestId('wardrobe')).toBeTruthy();
  });

  it('Diplomas: no button and a closed address; the panel still lists them', async () => {
    await setup();
    expect(await screen.findByTestId('diplomas-link')).toBeTruthy();
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-feature-diplomas'));
    await back();
    expect(screen.queryByTestId('diplomas-link')).toBeNull();
    await goTo('#/diplomas');
    expect(screen.getByTestId('feature-closed').getAttribute('data-feature')).toBe('diplomas');
    expect(screen.queryByTestId('diplomas-gallery')).toBeNull();
    // the panel is not affected
    await goTo('#/familia/diplomas');
    const question = (await screen.findByTestId('gate-question')).textContent!;
    const [, a, b] = /(\d+) × (\d+)/.exec(question)!;
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect(await screen.findByTestId('family-content')).toBeTruthy();
  });

  it('«Para ti»: the card disappears but the message stays in the panel', async () => {
    const { r } = await setup({ messages: true });
    fireEvent.click(screen.getByTestId('start-another'));
    expect(await screen.findByTestId('for-you')).toBeTruthy();
    await waitFor(() => expect(r.speaker.spokenText.join(' ')).toContain('Qué bien bailas'));
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-feature-forYou'));
    await back();
    expect(screen.queryByTestId('for-you')).toBeNull();
    // the message itself is still there for the adult
    await goTo('#/familia/mensajes');
    const question = (await screen.findByTestId('gate-question')).textContent!;
    const [, a, b] = /(\d+) × (\d+)/.exec(question)!;
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect((await screen.findByTestId('family-content')).textContent).toContain('Qué bien bailas');
  });

  it('Circo: switched off, there is no button and the address is closed', async () => {
    await setup();
    await waitFor(() => expect(screen.getByTestId('world-link').getAttribute('data-state')).toBe('open'));
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-world-enabled'));
    expect(screen.getByTestId('setting-day-0').matches(':disabled')).toBe(true);
    expect(screen.getByTestId('setting-visit-3').matches(':disabled')).toBe(true);
    await back();
    expect(screen.queryByTestId('world-link')).toBeNull();
    await goTo('#/mundo');
    expect(screen.getByTestId('feature-closed').getAttribute('data-feature')).toBe('world');
    expect(screen.queryByTestId('world')).toBeNull();
  });

  it('Circo: a day left out closes it that day with the usual reason (Monday here), and an allowed day is judged by the usual rule', async () => {
    const { r } = await setup();
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-day-0')); // Monday, the device's day
    await back();
    const link = await screen.findByTestId('world-link');
    expect(link.getAttribute('data-state')).toBe('closed');
    fireEvent.click(link);
    expect(screen.getByTestId('world-link-hint').textContent).toBe(world.closed['day-closed']);
    await goTo('#/mundo');
    expect((await screen.findByTestId('world-closed')).getAttribute('data-reason')).toBe('day-closed');
    // the next day (Tuesday) is allowed: the circus is closed only because no activity was done that day
    await back();
    r.clock.ms += 24 * 60 * MIN;
    await goTo('#/mundo');
    await waitFor(() => expect(screen.getByTestId('world-closed').getAttribute('data-reason')).toBe('needs-activity'));
  });

  it('Circo: the visit lasts what the adult chose (3 minutes), with the default untouched at 5', async () => {
    const { r } = await setup();
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-visit-3'));
    await back();
    await goTo('#/mundo');
    await screen.findByTestId('world');
    await waitFor(() => expect(screen.getByTestId('world').getAttribute('data-state')).toBe('playing'));
    await advance(r, 3 * MIN - 31_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('playing');
    await advance(r, 1_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('winding-down');
    await advance(r, 30_000);
    expect(screen.getByTestId('world').getAttribute('data-state')).toBe('over');
  });

  it('Sonido al empezar: until the child chooses, it decides; changing it applies at once and replaces a choice already made', async () => {
    const { memory } = await setup();
    fireEvent.click(screen.getByTestId('start-another'));
    expect((await screen.findByTestId('sound-toggle')).getAttribute('aria-pressed')).toBe('true');
    // the child switched it on by hand, then the adult decides the other way
    memory.set('nubo.sound', 'on');
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-sound-default'));
    expect(memory.has('nubo.sound')).toBe(false);
    await back();
    expect((await screen.findByTestId('sound-toggle')).getAttribute('aria-pressed')).toBe('false');
    // the child can still switch it on, and that choice is remembered over the family's value
    fireEvent.click(screen.getByTestId('sound-toggle'));
    expect(memory.get('nubo.sound')).toBe('on');
    expect(screen.getByTestId('sound-toggle').getAttribute('aria-pressed')).toBe('true');
  });

  it('Lectura automática: off, the card is not read by itself, and its speaker still reads on a tap', async () => {
    const { r } = await setup({ messages: true });
    await openSettings();
    fireEvent.click(screen.getByTestId('setting-auto-voice'));
    await back();
    fireEvent.click(screen.getByTestId('start-another'));
    await screen.findByTestId('for-you');
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(r.speaker.spokenText).toEqual([]);
    fireEvent.click(await screen.findByTestId('for-you-speaker-message'));
    await waitFor(() => expect(r.speaker.spokenText.join(' ')).toContain('Qué bien bailas'));
  });

  it('«Avisos de resultados»: the weekly summary shows in the panel only when asked, from the device clock', async () => {
    await setup();
    await openSettings();
    expect(screen.queryByTestId('weekly-summary')).toBeNull();
    fireEvent.click(screen.getByTestId('setting-weekly-summary'));
    const card = await screen.findByTestId('weekly-summary');
    expect(within(card).getByTestId('summary-week-activities').textContent).toBe(settingsText.summaryActivities(1));
    expect(within(card).getByTestId('summary-week-days').textContent).toBe(settingsText.summaryDays(1));
    expect(card.textContent).toContain('no se envía a ninguna parte');
  });

  it('without a settings repository (a device that cannot store) the defaults apply and nothing breaks', async () => {
    const { handle } = await device();
    renderEntry(handle, rig());
    await screen.findByTestId('finished');
    expect(await screen.findByTestId('wardrobe-link')).toBeTruthy();
    expect(await screen.findByTestId('diplomas-link')).toBeTruthy();
    await waitFor(() => expect(screen.getByTestId('world-link').getAttribute('data-state')).toBe('open'));
  });
});
