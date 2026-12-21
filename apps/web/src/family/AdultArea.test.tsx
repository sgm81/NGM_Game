// @vitest-environment jsdom
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository, type StorageHandle } from '../storage';
import AdultArea from './AdultArea';
import { makeAnswers, makeSession } from './fixtures';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

function handle(parts: { attempts?: ReturnType<typeof makeAnswers>; sessions?: ReturnType<typeof makeSession>[] } = {}) {
  const practice = new InMemoryRepository();
  const storage: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(new InMemoryAssessmentRepository(practice)),
    persistent: true,
  };
  return (async () => {
    for (const a of parts.attempts ?? []) await practice.recordAttempt(a);
    // The in-memory fallback keeps one session; the panel reads the latest one.
    for (const s of parts.sessions ?? []) await practice.saveSession(s);
    return storage;
  })();
}

const NOW = () => new Date(2026, 2, 6, 12, 0); // Friday 6 March 2026, local time

/** A fixed sequence of "random" draws, so the question asked is known. */
function sequence(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length]!;
}

async function openPanel(storage: StorageHandle, section: 'progreso' | 'calendario' = 'progreso') {
  // a = 3 + floor(4/7*7) = 7, b = 6 + floor(0.5*4) = 8 → 7 × 8
  render(
    <UiProvider>
      <AdultArea storage={storage} section={section} now={NOW} random={sequence(4 / 7 + 0.01, 0.5)} />
    </UiProvider>,
  );
  fireEvent.change(screen.getByTestId('gate-input'), { target: { value: '56' } });
  fireEvent.click(screen.getByTestId('gate-submit'));
  await screen.findByTestId('family-content');
}

describe('gate', () => {
  it('Una respuesta correcta abre el panel', async () => {
    const storage = await handle();
    render(<UiProvider><AdultArea storage={storage} section="progreso" random={sequence(4 / 7 + 0.01, 0.5)} /></UiProvider>);
    expect(screen.getByTestId('gate-question').textContent).toBe('¿Cuánto es 7 × 8?');
    expect(screen.queryByTestId('family-content')).toBeNull();
    const input = screen.getByTestId('gate-input') as HTMLInputElement;
    expect(input.type).toBe('number');
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: '56' } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect(await screen.findByTestId('family-content')).toBeTruthy();
    expect(screen.queryByTestId('gate')).toBeNull();
  });

  it('Una respuesta incorrecta no abre el panel y plantea otra pregunta; sin bloqueo', async () => {
    const storage = await handle();
    render(<UiProvider><AdultArea storage={storage} section="progreso" /></UiProvider>);
    const asked: string[] = [];
    for (let i = 0; i < 6; i++) {
      const q = screen.getByTestId('gate-question').textContent!;
      const [, a, b] = /(\d) × (\d)/.exec(q)!;
      asked.push(q);
      fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b) + 1) } });
      fireEvent.click(screen.getByTestId('gate-submit'));
      expect(screen.getByTestId('gate-wrong').textContent).toContain('Esa no es');
      expect(screen.queryByTestId('family-content')).toBeNull();
      expect(screen.queryByTestId('progress-view')).toBeNull();
      expect((screen.getByTestId('gate-input') as HTMLInputElement).value).toBe('');
      expect(screen.getByTestId('gate-question').textContent).not.toBe(q);
    }
    // After six failures it still lets a right answer in.
    const [, a, b] = /(\d) × (\d)/.exec(screen.getByTestId('gate-question').textContent!)!;
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(Number(a) * Number(b)) } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect(await screen.findByTestId('family-content')).toBeTruthy();
  });

  it('empty or non-numeric answers do not open it', async () => {
    const storage = await handle();
    render(<UiProvider><AdultArea storage={storage} section="progreso" /></UiProvider>);
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect(screen.queryByTestId('family-content')).toBeNull();
    expect(screen.getByTestId('gate-wrong')).toBeTruthy();
    fireEvent.change(screen.getByTestId('gate-input'), { target: { value: '1.5' } });
    fireEvent.click(screen.getByTestId('gate-submit'));
    expect(screen.queryByTestId('family-content')).toBeNull();
  });

  it('shows no data before the gate is passed', async () => {
    const storage = await handle({ attempts: makeAnswers('counting', 1, [true, true, true, true, true]) });
    render(<UiProvider><AdultArea storage={storage} section="calendario" /></UiProvider>);
    expect(screen.queryByTestId('calendar-view')).toBeNull();
    expect(screen.queryByTestId('progress-view')).toBeNull();
    expect(document.body.textContent).not.toMatch(/consolidad/i);
  });

  it('Volver desde la pregunta leaves the panel address', async () => {
    window.location.hash = '#/familia';
    render(<UiProvider><AdultArea storage={await handle()} section="progreso" /></UiProvider>);
    fireEvent.click(screen.getByTestId('family-back'));
    expect(window.location.hash).toBe('');
  });
});

describe('con y sin apoyo visual (RF21)', () => {
  const memory = (attempts: ReturnType<typeof makeAnswers>, replays = 0) =>
    attempts.map((a) => ({
      ...a,
      firstTryUnaided: replays === 0,
      exposure: { mode: 'brief' as const, plannedMs: 4000, shownMs: 4000, shown: ['objects' as const], hidden: ['objects' as const], replays, visualSupport: false },
    }));

  it('Distingue las respuestas con y sin apoyo visual y cuenta las ayudas', async () => {
    const attempts = [
      ...makeAnswers('counting', 2, [true, true, true, true, false, false]),
      ...memory(makeAnswers('counting', 2, [true, false], { startOrder: 7 })),
      ...memory(makeAnswers('counting', 2, [true, true], { startOrder: 9 }), 1),
    ];
    await openPanel(await handle({ attempts }));
    const table = screen.getByTestId('support-report');
    const cells = (row: string) =>
      ['support-answered', 'support-hits', 'support-helps'].map((id) => within(within(table).getByTestId(row)).getByTestId(id).textContent);
    expect(cells('support-with')).toEqual(['6', '4', '0']);
    expect(cells('support-without')).toEqual(['4', '1', '2']);
    expect(within(table).queryByTestId('support-empty')).toBeNull();
    expect(within(table).getByRole('table').textContent).toContain('Sin apoyo visual');
  });

  it('Sin respuestas de memoria dice que todavía no se ha practicado así', async () => {
    await openPanel(await handle({ attempts: makeAnswers('counting', 1, [true, true]) }));
    const table = screen.getByTestId('support-report');
    expect(within(within(table).getByTestId('support-without')).getByTestId('support-answered').textContent).toBe('0');
    expect(within(table).getByTestId('support-empty').textContent).toContain('de memoria');
  });
});

describe('progress', () => {
  it('Resumen con denominador y estados', async () => {
    const attempts = [
      ...makeAnswers('counting', 1, [true, true, true, true, true]),
      ...makeAnswers('addition', 1, [true, true, true, true, false], { startOrder: 6 }),
      ...makeAnswers('comparison', 1, [true, false, false, false, false], { startOrder: 11 }),
    ];
    await openPanel(await handle({ attempts }));
    expect(screen.getByTestId('summary').textContent).toBe('2 de 14 objetivos consolidados · 14 %');
    const status = (id: string) => within(screen.getByTestId(`objective-${id}`)).getByTestId('status');
    expect(status('counting-1').textContent).toContain('Consolidado');
    expect(status('comparison-1').textContent).toContain('Rendimiento bajo');
    expect(status('comparison-2').textContent).toContain('Sin evaluar');
    expect(status('comparison-2').textContent).not.toContain('bajo');
    expect(status('comparison-1').getAttribute('data-status')).not.toBe(status('comparison-2').getAttribute('data-status'));
    // Detail: answers, hits and the reason in Spanish
    const row = screen.getByTestId('objective-comparison-1');
    expect(within(row).getByTestId('answered').textContent).toBe('5');
    expect(within(row).getByTestId('hits').textContent).toBe('1');
    expect(within(row).getByTestId('decision').textContent).toContain('comparar (nivel 1) con 1 acierto');
  });

  it('an objective without practice says so explicitly and the diagnostic is missing', async () => {
    await openPanel(await handle());
    const row = screen.getByTestId('objective-counting-2');
    expect(row.textContent).toContain('Sin práctica todavía');
    expect(within(row).getByTestId('decision').textContent).toContain('Aún no hay decisión');
    expect(screen.getByTestId('placement').textContent).toContain('Todavía no se ha hecho el diagnóstico inicial');
    expect(screen.getByTestId('summary').textContent).toContain('0 de 14');
  });

  it('uses real tables with a caption and column headers per skill, and is read only', async () => {
    await openPanel(await handle());
    // Seven skill tables and the one with and without visual support (RF21).
    const tables = within(screen.getByTestId('progress-view'))
      .getAllByRole('table')
      .filter((t) => !screen.getByTestId('support-report').contains(t));
    expect(tables).toHaveLength(7);
    expect(within(screen.getByTestId('support-report')).getAllByRole('table')).toHaveLength(1);
    for (const t of tables) {
      expect(within(t).getByRole('rowheader', { name: /nivel 1/ })).toBeTruthy();
      expect(within(t).getAllByRole('columnheader').length).toBe(5);
    }
    expect(screen.getAllByRole('table')[0]!.querySelector('caption')?.textContent).toBe('Contar: objetivos por nivel');
    expect(document.querySelectorAll('input, textarea, select')).toHaveLength(0);
  });
});

describe('calendar', () => {
  const sessions = [makeSession('s1', { completedAt: '2026-03-02T10:10:00.000Z', activeMs: 600_000 })];
  const attempts = makeAnswers('counting', 1, [true, true, true, false, true, true, true, true, true, false, true, true], {
    sessionId: 's1',
    at: '2026-03-02T10:00:00.000Z',
  });

  it('distinguishes done and pending days by text and label, and shows the day detail', async () => {
    await openPanel(await handle({ attempts, sessions }), 'calendario');
    const monday = screen.getByTestId('day-2026-03-02');
    const tuesday = screen.getByTestId('day-2026-03-03');
    expect(monday.getAttribute('data-status')).toBe('completed');
    expect(tuesday.getAttribute('data-status')).toBe('pending');
    expect(monday.textContent).toContain('Hecho');
    expect(tuesday.textContent).toContain('Pendiente');
    expect(monday.getAttribute('aria-label')).toBe('lunes, 2 de marzo de 2026, completado');
    expect(tuesday.getAttribute('aria-label')).toContain('pendiente');
    expect(screen.getByTestId('day-2026-03-06').getAttribute('aria-current')).toBe('date');
    // Days before the first use and in the future are not pending.
    expect(screen.getByTestId('day-2026-03-01').getAttribute('data-status')).toBe('before-start');
    expect(screen.getByTestId('day-2026-03-07').getAttribute('data-status')).toBe('future');

    fireEvent.click(monday);
    const detail = screen.getByTestId('day-detail');
    expect(detail.getAttribute('data-day')).toBe('2026-03-02');
    expect(within(detail).getByTestId('detail-program').textContent).toBe('Matemáticas');
    expect(within(detail).getByTestId('detail-duration').textContent).toBe('10 min');
    expect(within(detail).getByTestId('detail-attempts').textContent).toBe('12');
    expect(within(detail).getByTestId('detail-hits').textContent).toBe('10');
    expect(monday.getAttribute('aria-pressed')).toBe('true');
  });

  it('a day without sessions shows an explicit empty state', async () => {
    await openPanel(await handle({ attempts, sessions }), 'calendario');
    fireEvent.click(screen.getByTestId('day-2026-03-04'));
    const detail = screen.getByTestId('day-detail');
    expect(within(detail).getByTestId('day-empty').textContent).toContain('Ese día no hubo sesiones');
    expect(within(detail).queryByTestId('detail-attempts')).toBeNull();
  });

  it('the month is a table from Monday to Sunday and the week a list of seven days', async () => {
    await openPanel(await handle({ attempts, sessions }), 'calendario');
    const headers = within(screen.getByTestId('month-grid')).getAllByRole('columnheader').map((h) => h.getAttribute('abbr'));
    expect(headers).toEqual(['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']);
    fireEvent.click(screen.getByTestId('view-week'));
    const list = screen.getByTestId('week-list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(7);
    expect(list.querySelector('[data-testid^="day-"]')!.getAttribute('data-testid')).toBe('day-2026-03-02');
    expect(within(list).getByTestId('day-2026-03-02').textContent).toContain('12 intentos · 10 aciertos');
    fireEvent.click(screen.getByTestId('cal-prev'));
    expect(within(screen.getByTestId('week-list')).getAllByRole('button')[0]!.getAttribute('data-testid')).toBe('day-2026-02-23');
    fireEvent.click(screen.getByTestId('cal-today'));
    expect(screen.getByTestId('day-detail').getAttribute('data-day')).toBe('2026-03-06');
  });

  it('navigates months across the year boundary', async () => {
    await openPanel(await handle(), 'calendario');
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByTestId('cal-prev'));
    expect(screen.getByTestId('cal-title').textContent).toBe('diciembre de 2025');
    await waitFor(() => expect(screen.getByTestId('day-2025-12-31')).toBeTruthy());
  });
});
