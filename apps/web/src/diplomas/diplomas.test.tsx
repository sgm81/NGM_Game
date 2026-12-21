// @vitest-environment jsdom
import { createFakeEffects, createFakeSpeaker, createNarrator } from '@nubo/audio-engine';
import { SUBJECTS, type Subject } from '@nubo/milestones-engine';
import { UiProvider } from '@nubo/ui';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Entry } from '../Entry';
import AdultArea from '../family/AdultArea';
import { makeAnswers, makeSession } from '../family/fixtures';
import { parseRoute, familyHref } from '../family/route';
import { InMemoryAssessmentRepository, InMemoryRepository, InMemoryWardrobeRepository, ResilientRepository, type StorageHandle } from '../storage';
import { DiplomasProvider } from './DiplomasProvider';
import { NewDiplomas } from './NewDiplomas';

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

/** A device whose child finished one activity with `hits` right answers (10 = two rounds: counting 1 consolidated). */
async function device(hits: number) {
  const practice = new InMemoryRepository();
  const assessment = new InMemoryAssessmentRepository(practice);
  await assessment.saveSession(makeSession('dx', { completedAt: '2026-01-01T09:50:00.000Z' }));
  if (hits > 0) {
    for (const a of makeAnswers('counting', 1, Array<boolean>(hits).fill(true), { sessionId: 'earlier' })) await practice.recordAttempt(a);
    await practice.saveSession(makeSession('earlier', { completedAt: '2026-03-02T10:10:00.000Z' }));
  }
  const handle: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(assessment),
    wardrobe: new InMemoryWardrobeRepository(),
    persistent: true,
  };
  return handle;
}

function audio() {
  const speaker = createFakeSpeaker(true);
  const narrator = createNarrator({ speaker, effects: createFakeEffects() });
  return { speaker, narrator };
}

function renderEntry(handle: StorageHandle) {
  const a = audio();
  render(
    <UiProvider>
      <Entry storage={handle} audio={a} soundStorage={{ getItem: () => null, setItem: () => {} }} feedbackMs={5} />
    </UiProvider>,
  );
  return a;
}

const goTo = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

describe('child side: finish screen, link and gallery (RF16)', () => {
  it('shows the diplomas the finished activity earned, and the voice is not repeated on a reload', async () => {
    const handle = await device(10);
    const { speaker } = renderEntry(handle);
    const box = await screen.findByTestId('new-diplomas');
    expect(within(box).getAllByTestId('new-diploma')).toHaveLength(2); // counting level 1 + first activity
    expect(box.getAttribute('role')).toBe('status');
    expect(speaker.spokenText).toEqual([]); // restored finished activity: silent
    expect(screen.getByTestId('diplomas-link-count').textContent).toBe('2');
  });

  it('says «¡Tienes un diploma nuevo!» once when the activity ran in this visit, and nothing with the sound off', async () => {
    const handle = await device(10);
    const on = audio();
    render(
      <DiplomasProvider storage={handle}>
        <NewDiplomas sessionId="earlier" narrator={on.narrator} announce />
      </DiplomasProvider>,
    );
    await screen.findByTestId('new-diplomas');
    await waitFor(() => expect(on.speaker.spokenText).toEqual(['¡Tienes un diploma nuevo!']));
    cleanup();
    const off = audio();
    off.narrator.setEnabled(false);
    render(
      <DiplomasProvider storage={handle}>
        <NewDiplomas sessionId="earlier" narrator={off.narrator} announce />
      </DiplomasProvider>,
    );
    await screen.findByTestId('new-diplomas');
    expect(off.speaker.spokenText).toEqual([]);
  });

  it('shows nothing when the activity earned nothing', async () => {
    const handle = await device(10);
    const { narrator } = audio();
    render(
      <DiplomasProvider storage={handle}>
        <NewDiplomas sessionId="another" narrator={narrator} announce />
      </DiplomasProvider>,
    );
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByTestId('new-diplomas')).toBeNull();
  });

  it('the welcome offers the gallery, which shows earned diplomas in colour and the rest as silhouettes', async () => {
    const handle = await device(10);
    renderEntry(handle);
    await screen.findByTestId('finished');
    await goTo('#/diplomas');
    await screen.findByTestId('diplomas');
    const items = await waitFor(() => {
      const found = screen.getAllByTestId('gallery-item');
      expect(found.filter((i) => i.getAttribute('data-state') === 'earned')).toHaveLength(2);
      return found;
    });
    expect(items).toHaveLength(SUBJECTS.flatMap((s) => s.milestones).length);
    expect(items.filter((i) => i.getAttribute('data-state') === 'pending')[0]!.getAttribute('aria-label')).toBe('Un diploma por conseguir.');
    expect(screen.getAllByTestId('gallery-count').map((c) => c.textContent)).toEqual([`2 de ${SUBJECTS[0]!.milestones.length}`, '0 de 4']);
    expect(screen.getByTestId('gallery-lectura').querySelectorAll('[data-testid="gallery-item"]')).toHaveLength(4);
    expect(screen.getByTestId('diplomas-area').querySelectorAll('a[href^="http"], form, input, iframe')).toHaveLength(0);
  });

  it('has a link on the welcome with no diplomas yet, and no count', async () => {
    renderEntry(await device(0));
    await screen.findByTestId('start');
    expect(screen.getByTestId('diplomas-link').getAttribute('href')).toBe('#/diplomas');
    expect(screen.queryByTestId('diplomas-link-count')).toBeNull();
  });
});

async function openPanel(section: 'diplomas' | 'recursos', subject?: string, subjects?: readonly Subject[]) {
  const handle = await device(10);
  render(
    <UiProvider>
      <AdultArea storage={handle} section={section} subject={subject} subjects={subjects} random={() => 0.5} now={() => new Date('2026-03-03T10:00:00')} />
    </UiProvider>,
  );
  const [a, b] = /(\d) × (\d)/.exec(screen.getByTestId('gate-question').textContent!)!.slice(1).map(Number) as [number, number];
  fireEvent.change(screen.getByTestId('gate-input'), { target: { value: String(a * b) } });
  fireEvent.click(screen.getByTestId('gate-submit'));
}

describe('family panel: diplomas and resources by subject (RF16)', () => {
  it('lists earned milestones with their date and the pending ones with rule and progress', async () => {
    await openPanel('diplomas');
    expect((await screen.findByTestId('diplomas-summary')).textContent).toBe(`Matemáticas: 2 de ${SUBJECTS[0]!.milestones.length} diplomas`);
    const rows = screen.getAllByTestId('diploma-row');
    const earned = rows.filter((r) => r.getAttribute('data-state') === 'earned');
    expect(earned).toHaveLength(2);
    expect(earned[0]!.textContent).toMatch(/Conseguido el .*2026/);
    const five = rows.find((r) => r.getAttribute('data-milestone') === 'actividades:5')!;
    expect(five.textContent).toContain('Avance: 1 de 5');
    expect(five.textContent).toContain('Completar 5 actividades de 10 minutos.');
    expect(screen.getByTestId('diplomas-view').querySelectorAll('button, input, select, textarea')).toHaveLength(0);
    expect(screen.getByTestId('tab-diplomas').getAttribute('aria-current')).toBe('page');
  });

  it('switches subject: the other subject has its own milestones and not the first one’s', async () => {
    await openPanel('diplomas', 'lectura');
    expect((await screen.findByTestId('diplomas-summary')).textContent).toBe('Lectura: 0 de 4 diplomas');
    expect(screen.getAllByTestId('diploma-row')).toHaveLength(4);
    expect(screen.getAllByTestId('diploma-row').map((r) => r.getAttribute('data-milestone'))).toEqual([
      'objetivo:letters-1', 'objetivo:letters-2', 'objetivo:sounds-1', 'objetivo:sounds-2',
    ]);
    expect(screen.getByTestId('subject-lectura').getAttribute('aria-current')).toBe('page');
    expect(screen.getByTestId('subject-matematicas').getAttribute('href')).toBe('#/familia/diplomas/matematicas');
    expect(screen.getByTestId('subject-matematicas').getAttribute('aria-current')).toBeNull();
  });

  it('shows the written guides without links or embedded content, for each subject', async () => {
    await openPanel('recursos');
    const guides = await screen.findAllByTestId('guide');
    expect(guides).toHaveLength(10);
    expect(guides[0]!.textContent).toContain('Contar hasta 5');
    expect(guides[0]!.textContent).toContain('Cómo ayudar en casa');
    expect(screen.getAllByTestId('general-guide')).toHaveLength(2);
    expect(screen.getByTestId('resources-view').querySelectorAll('a[href^="http"], iframe, video, audio, img, form')).toHaveLength(0);
    cleanup();
    await openPanel('recursos', 'lectura');
    const reading = await screen.findAllByTestId('guide');
    expect(reading).toHaveLength(4);
    expect(reading[0]!.textContent).toContain('Las vocales');
    expect(screen.getByTestId('general-guide').textContent).toContain('Cómo acompañar la lectura inicial');
    expect(screen.getByTestId('resources-view').textContent).not.toContain('Contar hasta 5');
    expect(screen.getByTestId('resources-view').querySelectorAll('a[href^="http"], iframe, video, audio, img, form')).toHaveLength(0);
  });
});

describe('routes', () => {
  it('knows #/diplomas and the subject of the panel sections', () => {
    expect(parseRoute('#/diplomas')).toEqual({ kind: 'diplomas' });
    expect(parseRoute('#/diplomas/otra')).toEqual({ kind: 'child' });
    expect(parseRoute('#/familia/diplomas')).toEqual({ kind: 'family', section: 'diplomas' });
    expect(parseRoute('#/familia/recursos/matematicas')).toEqual({ kind: 'family', section: 'recursos', subject: 'matematicas' });
    expect(parseRoute('#/familia/progreso/matematicas')).toEqual({ kind: 'family', section: 'progreso' });
    expect(familyHref('diplomas', 'matematicas')).toBe('#/familia/diplomas/matematicas');
    expect(familyHref('calendario', 'matematicas')).toBe('#/familia/calendario');
  });
});
