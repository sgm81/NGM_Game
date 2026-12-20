// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { CATALOG } from '@nubo/points-engine';
import { UiProvider } from '@nubo/ui';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Entry } from '../Entry';
import { makeAnswers, makeSession } from '../family/fixtures';
import { StarsView } from '../family/StarsView';
import type { PanelData } from '../family/panel-data';
import { InMemoryAssessmentRepository, InMemoryRepository, InMemoryWardrobeRepository, ResilientRepository, type StorageHandle } from '../storage';
import { FinishStars } from './FinishStars';
import { WardrobeProvider } from './WardrobeProvider';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: false, media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

/** A device whose child has already practised: `hits` right answers (2 stars each) in a session that is or is not completed. */
async function device(hits: number, options: { completed?: boolean } = {}) {
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  await assessment.saveSession(makeSession('dx', { completedAt: '2026-01-01T09:50:00.000Z' }));
  if (hits > 0) {
    for (const a of makeAnswers('counting', 1, Array<boolean>(hits).fill(true), { sessionId: 'earlier' })) await practice.recordAttempt(a);
    // A finished activity shows the finish screen on opening; an unfinished one, the pause screen.
    await practice.saveSession(makeSession('earlier', { completedAt: options.completed === false ? null : '2026-03-02T10:10:00.000Z' }));
  }
  const wardrobe = new InMemoryWardrobeRepository();
  const handle: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(assessment),
    wardrobe,
    persistent: true,
  };
  return { handle, practice, wardrobe };
}

function renderEntry(handle: StorageHandle) {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  render(
    <UiProvider>
      <Entry storage={handle} audio={{ speaker, narrator }} soundStorage={{ getItem: () => null, setItem: () => {} }} feedbackMs={5} />
    </UiProvider>,
  );
}

const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

async function openCamerino(hits: number, options: { completed?: boolean } = {}) {
  const d = await device(hits, options);
  renderEntry(d.handle);
  await screen.findByTestId('screen');
  await goTo('#/camerino');
  await screen.findByTestId('wardrobe');
  await waitFor(() => expect(screen.getByTestId('item-tutu-violet')).toBeTruthy());
  return d;
}

const balance = () => screen.getByTestId('wardrobe-balance-number').textContent;

describe('dressing room (RF15)', () => {
  it('Catálogo completo: every item with its name and price, grouped for the ballerina and for Nubo, and the balance', async () => {
    await openCamerino(10); // 10 answers + 10 first tries + 5 completed = 25
    expect(balance()).toBe('25');
    const ballerina = within(screen.getByTestId('group-ballerina'));
    const nubo = within(screen.getByTestId('group-nubo'));
    for (const item of CATALOG) {
      const card = screen.getByTestId(`item-${item.id}`);
      const group = item.slot === 'bow' || item.slot === 'crown' ? nubo : ballerina;
      expect(group.getByTestId(`item-${item.id}`)).toBe(card);
      expect(card.textContent).toContain(item.name);
      expect(screen.getByTestId(`state-${item.id}`).textContent).toContain(String(item.price));
      expect(card.getAttribute('aria-label')).toContain(item.name);
    }
  });

  it('Sin salidas de la aplicación: no external links, forms or inputs', async () => {
    await openCamerino(10);
    const area = screen.getByTestId('wardrobe-area');
    expect(area.querySelectorAll('a[href^="http"], form, input, iframe')).toHaveLength(0);
  });

  it('Una actividad compra algo: with the stars of one short activity something can be bought', async () => {
    await openCamerino(5); // 10 + 5 = 15
    fireEvent.click(screen.getByTestId('item-tutu-violet'));
    await waitFor(() => expect(balance()).toBe('5'));
  });

  it('Compra con saldo: the balance drops, the item is owned and worn, and the ballerina shows it', async () => {
    const { wardrobe } = await openCamerino(10);
    fireEvent.click(screen.getByTestId('item-hair-star'));
    await waitFor(() => expect(balance()).toBe('10')); // 25 - 15
    expect(screen.getByTestId('item-hair-star').getAttribute('data-state')).toBe('worn');
    expect(screen.getByTestId('wardrobe-message').textContent).toContain('Pasador de estrella');
    const purchases = await wardrobe.loadPurchases();
    expect(purchases.map((p) => [p.itemId, p.price])).toEqual([['hair-star', 15]]);
    expect((await wardrobe.loadWardrobe('local'))?.equipped).toEqual({ hair: 'hair-star' });
    // the ballerina of the ring, under the covered screen, wears it
    expect(within(screen.getByTestId('wardrobe-area')).getByTestId('horizon')).toBeTruthy();
    expect(document.querySelectorAll('[data-testid="horizon"] [data-part="hair-star"]').length).toBeGreaterThan(0);
    expect(screen.getByTestId('preview-ballerina').querySelector('[data-part="hair-star"]')).not.toBeNull();
  });

  it('Saldo insuficiente: nothing is recorded and the message is kind, short and says how many stars are missing', async () => {
    const { wardrobe } = await openCamerino(3, { completed: false }); // 3 + 3 = 6
    expect(balance()).toBe('6');
    fireEvent.click(screen.getByTestId('item-tutu-violet')); // 10
    await waitFor(() => expect(screen.getByTestId('wardrobe-message').textContent).toContain('Aún te faltan 4 estrellas'));
    expect(screen.getByTestId('wardrobe-message').textContent).toBe('✦Aún te faltan 4 estrellas. ¡Con otra actividad lo consigues!');
    expect(balance()).toBe('6');
    expect(await wardrobe.loadPurchases()).toEqual([]);
    expect(await wardrobe.loadWardrobe('local')).toBeNull();
    expect(screen.getByTestId('item-tutu-violet').getAttribute('data-state')).toBe('buy');
  });

  it('Mensaje amable: a status region, no alert and no words of error or punishment, and the room stays usable', async () => {
    await openCamerino(3, { completed: false });
    fireEvent.click(screen.getByTestId('item-crown-tiara'));
    const message = await screen.findByTestId('wardrobe-message');
    await waitFor(() => expect(message.textContent).not.toBe(''));
    expect(message.getAttribute('role')).toBe('status');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(message.textContent).not.toMatch(/error|mal\b|no puedes|fallo|prohibido|castigo/i);
    // still usable: a cheaper item can be bought right after
    fireEvent.click(screen.getByTestId('item-slippers-violet')); // 8 ≤ 6? no: 6 stars
    await waitFor(() => expect(message.textContent).toContain('faltan 2 estrellas'));
    expect((screen.getByTestId('wardrobe-back') as HTMLButtonElement).disabled).toBe(false);
  });

  it('Doble pulsación: two quick taps buy the item once', async () => {
    const { wardrobe } = await openCamerino(10);
    const card = screen.getByTestId('item-tutu-violet');
    fireEvent.click(card);
    fireEvent.click(card);
    await waitFor(() => expect(balance()).toBe('15'));
    await waitFor(async () => expect(await wardrobe.loadPurchases()).toHaveLength(1));
  });

  it('Cambiar de objeto en la misma ranura y Quitar', async () => {
    const { wardrobe } = await openCamerino(20); // 40 + 5 = 45
    fireEvent.click(screen.getByTestId('item-tutu-violet'));
    await waitFor(() => expect(screen.getByTestId('item-tutu-violet').getAttribute('data-state')).toBe('worn'));
    fireEvent.click(screen.getByTestId('item-tutu-mint'));
    await waitFor(() => expect(screen.getByTestId('item-tutu-mint').getAttribute('data-state')).toBe('worn'));
    expect(screen.getByTestId('item-tutu-violet').getAttribute('data-state')).toBe('owned');
    expect(balance()).toBe('25');
    expect((await wardrobe.loadWardrobe('local'))?.equipped).toEqual({ tutu: 'tutu-mint' });
    // wear the first again (free), then take it off
    fireEvent.click(screen.getByTestId('item-tutu-violet'));
    await waitFor(() => expect(screen.getByTestId('item-tutu-violet').getAttribute('data-state')).toBe('worn'));
    expect(balance()).toBe('25');
    fireEvent.click(screen.getByTestId('item-tutu-violet'));
    await waitFor(() => expect(screen.getByTestId('item-tutu-violet').getAttribute('data-state')).toBe('owned'));
    expect((await wardrobe.loadWardrobe('local'))?.equipped).toEqual({});
    expect(await wardrobe.loadPurchases()).toHaveLength(2);
  });

  it('Se conserva al recargar: a new session of the app reads the same costume and balance', async () => {
    const { handle } = await openCamerino(10);
    fireEvent.click(screen.getByTestId('item-bow-gold'));
    await waitFor(() => expect(balance()).toBe('15'));
    cleanup();
    renderEntry(handle);
    await screen.findByTestId('finished');
    await goTo('#/camerino');
    await waitFor(() => expect(screen.getByTestId('item-bow-gold').getAttribute('data-state')).toBe('worn'));
    expect(balance()).toBe('15');
    expect(screen.getByTestId('wardrobe-mascot').querySelector('[data-part="bow"]')!.innerHTML).toContain('var(--color-gold)');
  });

  it('Volver: leaves the room for the screen before', async () => {
    await openCamerino(10);
    fireEvent.click(screen.getByTestId('wardrobe-back'));
    expect(window.location.hash).toBe('');
    expect(screen.queryByTestId('wardrobe')).toBeNull();
    expect(await screen.findByTestId('finished')).toBeTruthy();
  });
});

describe('entry to the dressing room', () => {
  it('Acceso en la bienvenida; sin acceso durante un ejercicio ni en la pausa', async () => {
    const { handle } = await device(0);
    renderEntry(handle);
    const link = await screen.findByTestId('wardrobe-link');
    expect(link.getAttribute('href')).toBe('#/camerino');
    fireEvent.click(await screen.findByTestId('start'));
    await screen.findByTestId('prompt');
    expect(document.querySelectorAll('a[href="#/camerino"]')).toHaveLength(0);
    fireEvent.click(screen.getByTestId('pause'));
    await screen.findByTestId('resume');
    expect(document.querySelectorAll('a[href="#/camerino"]')).toHaveLength(0);
  });

  it('Acceso al terminar: the finish screen shows the stars won and the link', async () => {
    const { handle } = await device(10);
    renderEntry(handle);
    await screen.findByTestId('finished');
    expect(screen.getByTestId('wardrobe-link').getAttribute('href')).toBe('#/camerino');
    await waitFor(() => expect(screen.getByTestId('stars-earned').textContent).toBe('Has ganado 25 estrellas.'));
    expect(screen.getByTestId('stars-balance').textContent).toBe('Ahora tienes 25 estrellas.');
    expect(screen.getByTestId('wardrobe-link-balance').textContent).toBe('25');
  });

  it('there is no link in the diagnostic', async () => {
    const practice = new InMemoryRepository();
    renderEntry({
      repository: new ResilientRepository(practice),
      assessment: new ResilientRepository(new InMemoryAssessmentRepository(practice)),
      persistent: true,
    });
    await screen.findByTestId('assessment-welcome');
    expect(document.querySelectorAll('a[href="#/camerino"]')).toHaveLength(0);
  });

  it('Dirección directa durante un ejercicio: the activity pauses, nothing is recorded and the room opens apart', async () => {
    const { handle, practice } = await device(0);
    renderEntry(handle);
    fireEvent.click(await screen.findByTestId('start'));
    const promptId = (await screen.findByTestId('prompt')).getAttribute('data-exercise-id');
    const before = practice.attempts.size;
    await goTo('#/camerino');
    await screen.findByTestId('wardrobe');
    await waitFor(() => expect(screen.getByTestId('screen').getAttribute('data-state')).toBe('paused'));
    expect(screen.getByTestId('screen').parentElement!.hasAttribute('inert')).toBe(true);
    expect(practice.attempts.size).toBe(before);
    fireEvent.click(screen.getByTestId('wardrobe-back'));
    fireEvent.click(await screen.findByTestId('resume'));
    expect((await screen.findByTestId('prompt')).getAttribute('data-exercise-id')).toBe(promptId);
  });
});

describe('finish screen stars', () => {
  it('shows the stars of the activity and the balance', async () => {
    const { handle } = await device(12);
    render(
      <UiProvider>
        <WardrobeProvider storage={handle}>
          <FinishStars sessionId="earlier" />
        </WardrobeProvider>
      </UiProvider>,
    );
    expect((await screen.findByTestId('stars-earned')).textContent).toBe('Has ganado 29 estrellas.'); // 12 + 12 + 5
    expect(screen.getByTestId('stars-balance').textContent).toBe('Ahora tienes 29 estrellas.');
  });
});

describe('«Estrellas» in the family panel', () => {
  const data = (over: Partial<PanelData> = {}): PanelData => ({
    state: {} as never,
    attempts: [...makeAnswers('counting', 1, Array<boolean>(10).fill(true), { sessionId: 'a', at: '2026-03-02T10:00:00.000Z' })],
    sessions: [makeSession('a', { completedAt: '2026-03-02T10:10:00.000Z' })],
    purchases: [{ id: 'p1', learnerId: 'local', itemId: 'tutu-violet', price: 10, at: '2026-03-03T09:00:00.000Z' }],
    ...over,
  });

  it('El libro en el panel: balance, and newest first with day, concept, signed change and balance', () => {
    render(<StarsView data={data()} />);
    expect(screen.getByTestId('panel-balance').textContent).toBe('15 estrellas');
    const rows = screen.getAllByTestId('ledger-row');
    expect(rows.map((r) => r.getAttribute('data-kind'))).toEqual(['purchase', 'activity', 'exercises']);
    const first = within(rows[0]!);
    expect(first.getByTestId('ledger-concept').textContent).toBe('Compra: Tutú violeta');
    expect(first.getByTestId('ledger-delta').textContent).toContain('−10');
    expect(first.getByTestId('ledger-balance').textContent).toBe('15');
    expect(first.getByTestId('ledger-day').textContent).toMatch(/3/);
    const second = within(rows[1]!);
    expect(second.getByTestId('ledger-delta').textContent).toContain('+5');
    expect(second.getByTestId('ledger-balance').textContent).toBe('25');
    expect(within(rows[2]!).getByTestId('ledger-delta').textContent).toContain('+20');
    // a sign that is not only colour: it is text, with a spoken form
    expect(first.getByTestId('ledger-delta').textContent).toContain('10 gastada');
  });

  it('Sin movimientos: balance 0 and an explicit empty state', () => {
    render(<StarsView data={data({ attempts: [], sessions: [], purchases: [] })} />);
    expect(screen.getByTestId('panel-balance').textContent).toBe('0 estrellas');
    expect(screen.getByTestId('stars-empty')).toBeTruthy();
    expect(screen.queryByTestId('ledger')).toBeNull();
  });

  it('Solo lectura: no buttons, links or inputs that change anything', () => {
    render(<StarsView data={data()} />);
    expect(screen.getByTestId('stars-view').querySelectorAll('button, input, a, select, textarea')).toHaveLength(0);
  });
});

describe('routes and the panel tab', () => {
  it('#/camerino is the dressing room, #/familia/estrellas the ledger and the rest is unchanged', async () => {
    const { parseRoute } = await import('../family/route');
    expect(parseRoute('#/camerino')).toEqual({ kind: 'wardrobe' });
    expect(parseRoute('#/camerino/')).toEqual({ kind: 'wardrobe' });
    expect(parseRoute('#/camerino/otra')).toEqual({ kind: 'child' });
    expect(parseRoute('#/familia/estrellas')).toEqual({ kind: 'family', section: 'estrellas' });
    expect(parseRoute('#/familia/calendario')).toEqual({ kind: 'family', section: 'calendario' });
  });

  it('the «Estrellas» tab of the panel reads the stored purchases and attempts', async () => {
    const { default: AdultArea } = await import('../family/AdultArea');
    const { handle, wardrobe } = await device(10);
    await wardrobe.addPurchase({ id: 'p1', learnerId: 'local', itemId: 'bow-gold', price: 10, at: '2026-03-03T09:00:00.000Z' });
    render(
      <UiProvider>
        <AdultArea storage={handle} section="estrellas" random={() => 0.5} />
      </UiProvider>,
    );
    const [a, b] = /(\d) × (\d)/.exec(screen.getByTestId('gate-question').textContent!)!.slice(1).map(Number) as [number, number];
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(a * b) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect((await screen.findByTestId('panel-balance')).textContent).toBe('15 estrellas');
    expect(screen.getAllByTestId('ledger-row')).toHaveLength(3);
    expect(screen.getByTestId('tab-estrellas').getAttribute('aria-current')).toBe('page');
  });
});
