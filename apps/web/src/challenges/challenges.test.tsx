// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import type { Challenge, Message } from '@nubo/challenges-engine';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ActivityScreen } from '../activity/ActivityScreen';
import AdultArea from '../family/AdultArea';
import { makeAnswers, makeSession } from '../family/fixtures';
import { summarizeDays } from '../family/calendar';
import { InMemoryRepository, ResilientRepository, type StorageHandle } from '../storage';
import { ChallengesProvider } from './ChallengesProvider';
import { progressInputOf } from './inputs';
import { challengesOf, createChallenge, loadChallengesData } from './service';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, onchange: null, addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

const at = (day: number, hour = 12, minute = 0) => new Date(2026, 2, day, hour, minute); // March 2026, local time
const iso = (day: number, hour = 12) => at(day, hour).toISOString();

const challenge = (patch: Partial<Challenge> = {}): Challenge => ({
  id: 'c1', learnerId: 'local', kind: 'days', target: 3, message: '¡Tres días con Nubo!', startDay: '2026-03-02', deadline: null,
  createdAt: iso(2, 9), updatedAt: iso(2, 9), cancelledAt: null, celebratedAt: null, ...patch,
});
const message = (patch: Partial<Message> = {}): Message => ({
  id: 'm1', learnerId: 'local', text: '¡Qué bien bailas!', startDay: '2026-03-03', endDay: '2026-03-05',
  createdAt: iso(2, 9), updatedAt: iso(2, 9), cancelledAt: null, ...patch,
});

function makeStorage() {
  const inner = new InMemoryRepository();
  const storage: StorageHandle = { repository: new ResilientRepository(inner), persistent: true };
  return { inner, storage };
}

describe('what counts as a practice day (RF13, calendar rules of RF10)', () => {
  it('the practice days are the «Hecho» days of the calendar: two sessions the same day are one day', () => {
    const sessions = [
      makeSession('a', { completedAt: at(2, 10).toISOString() }),
      makeSession('b', { completedAt: at(2, 18).toISOString() }),
      makeSession('c', { completedAt: at(3, 9).toISOString() }),
      makeSession('open', { completedAt: null, activeMs: 5000, attemptCount: 1, updatedAt: at(4, 9).toISOString() }),
    ];
    const attempts = makeAnswers('counting', 1, [true, true], { sessionId: 'a', at: at(2, 10).toISOString() });
    const calendar = [...summarizeDays(sessions, attempts)].filter(([, s]) => s.completedSessions > 0).map(([d]) => d).sort();
    expect([...progressInputOf(sessions, attempts).practiceDays].sort()).toEqual(calendar);
    expect(calendar).toEqual(['2026-03-02', '2026-03-03']);
  });

  it('the stars of a day are the earned stars of the ledger, not what was spent', () => {
    const sessions = [makeSession('a', { completedAt: at(2, 10).toISOString() })];
    const attempts = makeAnswers('counting', 1, [true, false], { sessionId: 'a', at: at(2, 9, 50).toISOString() });
    // 2 answers + 1 first try + 5 for the activity
    expect(progressInputOf(sessions, attempts).starsByDay.get('2026-03-02')).toBe(8);
  });
});

describe('service', () => {
  it('creates a challenge that starts today and saving the same one twice leaves one', async () => {
    const { storage } = makeStorage();
    const first = await createChallenge(storage, { kind: 'days', target: 3, message: 'Hola', deadline: null }, { now: () => at(2, 9), newId: () => 'x' });
    expect(first).toMatchObject({ id: 'x', startDay: '2026-03-02', celebratedAt: null, cancelledAt: null });
    await challengesOf(storage).saveChallenge(first);
    expect((await loadChallengesData(storage)).challenges).toHaveLength(1);
  });
});

/** Welcome screen with the voice and the adult's data. */
async function welcome(options: { challenges?: Challenge[]; messages?: Message[]; now?: Date; sessions?: ReturnType<typeof makeSession>[]; available?: boolean; stored?: string } = {}) {
  const { inner, storage } = makeStorage();
  const repo = challengesOf(storage);
  for (const c of options.challenges ?? []) await repo.saveChallenge(c);
  for (const m of options.messages ?? []) await repo.saveMessage(m);
  for (const s of options.sessions ?? []) await inner.saveSession(s);
  // the saved sessions are history; the child starts from the welcome
  if (options.sessions) (inner as unknown as { session: null }).session = null;
  const speaker = createFakeSpeaker(options.available ?? true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  const memory = new Map<string, string>(options.stored ? [['nubo.sound', options.stored]] : []);
  const soundStorage = { getItem: (k: string) => memory.get(k) ?? null, setItem: (k: string, v: string) => void memory.set(k, v) };
  const now = options.now ?? at(4, 12);
  render(
    <UiProvider>
      <ChallengesProvider storage={storage} now={() => now}>
        <ActivityScreen audio={{ speaker, narrator }} soundStorage={soundStorage} storage={storage} />
      </ChallengesProvider>
    </UiProvider>,
  );
  await screen.findByTestId('start');
  return { speaker, storage, inner };
}

describe('the child sees and hears the message while it is valid (RF14)', () => {
  it('Vigente: shows the text with a speaker, and reads it once', async () => {
    const { speaker } = await welcome({ messages: [message()] });
    expect(await screen.findByTestId('for-you-message')).toBeTruthy();
    expect(screen.getByTestId('for-you-text').textContent).toBe('¡Qué bien bailas!');
    await waitFor(() => expect(speaker.spokenText).toEqual(['¡Qué bien bailas!']));
    expect(screen.getByTestId('start').textContent).toBe('Empezar');
    expect(screen.getAllByRole('button').filter((b) => b.getAttribute('data-testid') === 'start')).toHaveLength(1);
  });

  it('Lectura y repetición: the speaker reads it again', async () => {
    const { speaker } = await welcome({ messages: [message()] });
    await waitFor(() => expect(speaker.spokenText).toHaveLength(1));
    speaker.finish();
    fireEvent.click(await screen.findByLabelText('Escuchar el mensaje'));
    await waitFor(() => expect(speaker.spokenText).toEqual(['¡Qué bien bailas!', '¡Qué bien bailas!']));
  });

  it('Último día entero: still there at 23:59 of the last day, gone the next day', async () => {
    await welcome({ messages: [message()], now: at(5, 23, 59) });
    expect(await screen.findByTestId('for-you-message')).toBeTruthy();
    cleanup();
    await welcome({ messages: [message()], now: at(6, 0, 0) });
    expect(screen.queryByTestId('for-you')).toBeNull();
  });

  it('a scheduled, expired or cancelled message is not shown', async () => {
    await welcome({ messages: [message({ id: 'a', startDay: '2026-03-10', endDay: '2026-03-12' }), message({ id: 'b', endDay: '2026-03-03' }), message({ id: 'c', cancelledAt: iso(3) })], now: at(4) });
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId('for-you')).toBeNull();
  });

  it('Varios vigentes: only the most recently created one', async () => {
    await welcome({ messages: [message({ id: 'old', text: 'Antiguo' }), message({ id: 'new', text: 'Nuevo', createdAt: iso(3, 9) })], now: at(4) });
    await screen.findByTestId('for-you-message');
    expect(screen.getAllByTestId('for-you-text').map((t) => t.textContent)).toEqual(['Nuevo']);
  });

  it('Sin voz o sin sonido: no speaker, the text is still there and nothing is read', async () => {
    const noVoice = await welcome({ messages: [message()], available: false });
    await screen.findByTestId('for-you-message');
    expect(screen.queryByTestId('for-you-speaker-message')).toBeNull();
    expect(noVoice.speaker.spokenText).toEqual([]);
    cleanup();
    const off = await welcome({ messages: [message()], stored: 'off' });
    await screen.findByTestId('for-you-message');
    expect(screen.queryByTestId('for-you-speaker-message')).toBeNull();
    expect(off.speaker.spokenText).toEqual([]);
  });

  it('Empezar corta la lectura y la tarjeta no está en el ejercicio', async () => {
    const { speaker } = await welcome({ messages: [message()] });
    await waitFor(() => expect(speaker.speaking).toBe(true));
    fireEvent.click(screen.getByTestId('start'));
    await screen.findByTestId('prompt');
    expect(speaker.cancels).toBeGreaterThan(0);
    expect(screen.queryByTestId('for-you')).toBeNull();
    // the exercise prompt is read without waiting for the message
    await waitFor(() => expect(speaker.spokenText.length).toBeGreaterThan(1));
    expect(speaker.spokenText[1]).toBe(screen.getByTestId('prompt').textContent);
  });
});

describe('the active challenge and its celebration (RF13)', () => {
  it('Reto activo en la bienvenida: three stars with one filled and «Te faltan dos días.»', async () => {
    const sessions = [makeSession('s1', { completedAt: at(2, 10).toISOString() })];
    await welcome({ challenges: [challenge()], sessions, now: at(3) });
    await screen.findByTestId('for-you-challenge');
    const stars = screen.getByTestId('for-you-stars');
    expect(stars.getAttribute('aria-label')).toBe('1 de 3 días');
    expect([...stars.querySelectorAll('svg')].map((s) => s.getAttribute('data-filled'))).toEqual(['true', 'false', 'false']);
    expect(screen.getByTestId('for-you-left').textContent).toBe('Te faltan dos días.');
  });

  it('a star-based challenge shows a bar with the stars still missing', async () => {
    const sessions = [makeSession('s1', { completedAt: at(2, 10).toISOString() })];
    await welcome({ challenges: [challenge({ kind: 'stars', target: 30 })], sessions, now: at(3) });
    await screen.findByTestId('for-you-challenge');
    // 5 stars for the completed activity
    expect(screen.getByTestId('for-you-bar').getAttribute('aria-valuenow')).toBe('5');
    expect(screen.getByTestId('for-you-left').textContent).toBe('Te faltan veinticinco estrellas.');
  });

  it('Una sola vez: the celebration is read, shown until «Empezar», and not shown again', async () => {
    const sessions = [makeSession('s1', { completedAt: at(3, 10).toISOString() })];
    const { speaker, storage } = await welcome({ challenges: [challenge({ target: 1 })], sessions, now: at(3, 12) });
    await screen.findByTestId('for-you-celebration');
    expect(screen.getByText('¡Lo conseguiste!')).toBeTruthy();
    await waitFor(() => expect(speaker.spokenText).toEqual(['¡Lo conseguiste! ¡Tres días con Nubo!']));
    fireEvent.click(screen.getByTestId('start'));
    await screen.findByTestId('prompt');
    await waitFor(async () => expect((await loadChallengesData(storage)).challenges[0]!.celebratedAt).not.toBeNull());
  });

  it('a celebration already seen does not come back', async () => {
    const sessions = [makeSession('s1', { completedAt: at(3, 10).toISOString() })];
    await welcome({ challenges: [challenge({ target: 1, celebratedAt: iso(3) })], sessions, now: at(4) });
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByTestId('for-you')).toBeNull();
  });
});

describe('the panel sections (RF13, RF14)', () => {
  async function panel(section: 'retos' | 'mensajes', seed: { challenges?: Challenge[]; messages?: Message[]; sessions?: ReturnType<typeof makeSession>[] } = {}, day = at(4)) {
    const { inner, storage } = makeStorage();
    const repo = challengesOf(storage);
    for (const c of seed.challenges ?? []) await repo.saveChallenge(c);
    for (const m of seed.messages ?? []) await repo.saveMessage(m);
    for (const s of seed.sessions ?? []) await inner.saveSession(s);
    // 7 × 8
    const draws = [4 / 7 + 0.01, 0.5];
    let i = 0;
    render(
      <UiProvider>
        <AdultArea storage={storage} section={section} now={() => day} random={() => draws[i++ % 2]!} />
      </UiProvider>,
    );
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: '56' } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    await screen.findByTestId('family-content');
    await waitFor(() => expect(screen.queryByText(/Cargando/)).toBeNull());
    return { storage };
  }
  const type = (testId: string, value: string) => fireEvent.change(screen.getByTestId(testId), { target: { value } });

  it('Solo con la pregunta de adultos: nothing is shown before it', async () => {
    const { storage } = makeStorage();
    await challengesOf(storage).saveChallenge(challenge());
    render(<UiProvider><AdultArea storage={storage} section="retos" /></UiProvider>);
    expect(screen.getByTestId('gate')).toBeTruthy();
    expect(document.body.textContent).not.toContain('¡Tres días con Nubo!');
    expect(screen.queryByTestId('challenges-view')).toBeNull();
  });

  it('Crear un reto de tres días: preview, save and the list shows it active with 0 of 3', async () => {
    const { storage } = await panel('retos');
    expect(screen.getByTestId('challenges-empty')).toBeTruthy();
    fireEvent.click(screen.getByTestId('new-challenge'));
    type('challenge-message', '¡Tres días con Nubo!');
    const preview = screen.getByTestId('preview');
    expect(within(preview).getByTestId('preview-card').textContent).toContain('¡Tres días con Nubo!');
    expect(within(preview).getByTestId('preview-card').textContent).toContain('Te faltan tres días.');
    expect(within(preview).getByTestId('preview-after').textContent).toContain('¡Lo conseguiste!');
    fireEvent.click(screen.getByTestId('save'));
    const item = await screen.findByTestId('challenge-item');
    expect(item.getAttribute('data-status')).toBe('active');
    expect(within(item).getByTestId('challenge-progress-text').textContent).toBe('0 de 3 días');
    expect(within(item).getByTestId('status').textContent).toContain('Activo');
    expect(within(item).getByTestId('challenge-dates').textContent).toContain('2026');
    expect((await loadChallengesData(storage)).challenges).toHaveLength(1);
  });

  it('Reto no válido: nothing is saved and every wrong field says why in text', async () => {
    const { storage } = await panel('retos');
    fireEvent.click(screen.getByTestId('new-challenge'));
    type('challenge-target', '0');
    type('challenge-deadline', '2026-03-03');
    fireEvent.click(screen.getByTestId('save'));
    expect(screen.getByTestId('challenge-message-error').textContent).toContain('Escribe un mensaje');
    expect(screen.getByTestId('challenge-target-error').textContent).toContain('fuera del rango');
    expect(screen.getByTestId('challenge-deadline-error').textContent).toContain('anterior a hoy');
    expect(screen.getByTestId('challenge-message').getAttribute('aria-invalid')).toBe('true');
    expect((await loadChallengesData(storage)).challenges).toEqual([]);
  });

  it('a star challenge can be created with a deadline', async () => {
    const { storage } = await panel('retos');
    fireEvent.click(screen.getByTestId('new-challenge'));
    fireEvent.click(screen.getByTestId('kind-stars'));
    type('challenge-target', '50');
    type('challenge-message', 'Cincuenta estrellas');
    type('challenge-deadline', '2026-03-10');
    fireEvent.click(screen.getByTestId('save'));
    await screen.findByTestId('challenge-item');
    expect((await loadChallengesData(storage)).challenges[0]).toMatchObject({ kind: 'stars', target: 50, deadline: '2026-03-10', startDay: '2026-03-04' });
  });

  it('Editar un reto activo: the list shows the new text and progress and it is the same challenge', async () => {
    const { storage } = await panel('retos', { challenges: [challenge()] });
    fireEvent.click(await screen.findByTestId('edit'));
    expect(screen.getByTestId('kind-days').matches(':disabled')).toBe(true);
    type('challenge-message', 'Cuatro días');
    type('challenge-target', '4');
    fireEvent.click(screen.getByTestId('save'));
    await waitFor(() => expect(screen.getByTestId('challenge-text').textContent).toBe('Cuatro días'));
    expect(screen.getByTestId('challenge-progress-text').textContent).toBe('0 de 4 días');
    const saved = (await loadChallengesData(storage)).challenges;
    expect(saved).toHaveLength(1);
    expect(saved[0]!.id).toBe('c1');
  });

  it('Cancelar con confirmación: «No» keeps it, «Sí, cancelar» cancels it and removes the actions', async () => {
    const { storage } = await panel('retos', { challenges: [challenge()] });
    fireEvent.click(await screen.findByTestId('cancel'));
    expect(screen.getByTestId('confirm-cancel').textContent).toContain('¿Cancelar este reto?');
    fireEvent.click(screen.getByTestId('cancel-no'));
    expect(screen.getByTestId('challenge-item').getAttribute('data-status')).toBe('active');
    fireEvent.click(screen.getByTestId('cancel'));
    fireEvent.click(screen.getByTestId('cancel-yes'));
    await waitFor(() => expect(screen.getByTestId('challenge-item').getAttribute('data-status')).toBe('cancelled'));
    expect(screen.getByTestId('status').textContent).toContain('Cancelado');
    expect(screen.queryByTestId('edit')).toBeNull();
    expect((await loadChallengesData(storage)).challenges[0]!.cancelledAt).not.toBeNull();
  });

  it('Sin acciones en un reto conseguido, vencido o cancelado; con icono y texto', async () => {
    const sessions = [makeSession('s1', { completedAt: at(2, 10).toISOString() })];
    await panel('retos', {
      sessions,
      challenges: [
        challenge({ id: 'done', target: 1 }),
        challenge({ id: 'late', deadline: '2026-03-03', createdAt: iso(2, 8) }),
        challenge({ id: 'off', cancelledAt: iso(3), createdAt: iso(2, 7) }),
      ],
    });
    const items = await screen.findAllByTestId('challenge-item');
    expect(items.map((i) => i.getAttribute('data-status'))).toEqual(['completed', 'expired', 'cancelled']);
    expect(screen.queryByTestId('edit')).toBeNull();
    expect(screen.queryByTestId('cancel')).toBeNull();
    expect(items.map((i) => within(i).getByTestId('status').textContent)).toEqual(['✓Conseguido', '⌛Vencido', '✕Cancelado']);
  });

  it('Programar un mensaje: end date is required, then it appears as vigente until that day', async () => {
    const { storage } = await panel('mensajes');
    fireEvent.click(screen.getByTestId('new-message'));
    type('message-input', '¡Qué bien bailas!');
    fireEvent.click(screen.getByTestId('save'));
    expect(screen.getByTestId('message-end-error').textContent).toContain('Elige hasta qué día');
    expect((await loadChallengesData(storage)).messages).toEqual([]);
    expect(screen.getByTestId('preview-card').textContent).toContain('¡Qué bien bailas!');
    type('message-end', '2026-03-06');
    fireEvent.click(screen.getByTestId('save'));
    const item = await screen.findByTestId('message-item');
    expect(item.getAttribute('data-status')).toBe('active');
    expect(within(item).getByTestId('status').textContent).toContain('Vigente');
    expect(within(item).getByTestId('message-window').textContent).toContain('vigente hasta el');
    expect((await loadChallengesData(storage)).messages[0]).toMatchObject({ startDay: '2026-03-04', endDay: '2026-03-06' });
  });

  it('Mensaje no válido: an end before the start and an empty text are refused', async () => {
    await panel('mensajes');
    fireEvent.click(screen.getByTestId('new-message'));
    type('message-end', '2026-03-03');
    fireEvent.click(screen.getByTestId('save'));
    expect(screen.getByTestId('message-text-error').textContent).toContain('Escribe un mensaje');
    expect(screen.getByTestId('message-end-error').textContent).toContain('anterior');
  });

  it('Estados según el día, y cancelar un mensaje vigente', async () => {
    const { storage } = await panel('mensajes', {
      messages: [
        message({ id: 'now' }),
        message({ id: 'soon', startDay: '2026-03-10', endDay: '2026-03-12', createdAt: iso(2, 8) }),
        message({ id: 'past', startDay: '2026-03-01', endDay: '2026-03-02', createdAt: iso(2, 7) }),
      ],
    });
    const items = await screen.findAllByTestId('message-item');
    expect(items.map((i) => i.getAttribute('data-status'))).toEqual(['active', 'upcoming', 'expired']);
    expect(within(items[2]!).getByTestId('message-window').textContent).toContain('Venció el');
    expect(within(items[2]!).queryByTestId('edit')).toBeNull();
    fireEvent.click(within(items[0]!).getByTestId('cancel'));
    fireEvent.click(screen.getByTestId('cancel-yes'));
    await waitFor(() => expect(screen.getAllByTestId('message-item').map((i) => i.getAttribute('data-status'))).toEqual(['upcoming', 'expired', 'cancelled']));
    expect((await loadChallengesData(storage)).messages.find((m) => m.id === 'now')!.cancelledAt).not.toBeNull();
  });

  it('the panel has the two sections in its navigation', async () => {
    await panel('retos');
    expect(screen.getByTestId('tab-retos').getAttribute('aria-current')).toBe('page');
    expect(screen.getByTestId('tab-mensajes').getAttribute('href')).toBe('#/familia/mensajes');
  });
});
