import { expect, test } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  gotoPractice,
  installPausedClock,
  readStore,
  startActivity,
} from './helpers';
import { answerGate, answers, openFamily, seedMany, session } from './family-helpers';

test.describe('adult gate (RF01)', () => {
  test('a wrong answer does not open the panel and asks another; a right one does', async ({ page }) => {
    await gotoPractice(page);
    await page.getByTestId('family-link').click();
    await expect(page.getByTestId('gate')).toBeVisible();
    const first = await page.getByTestId('gate-question').innerText();
    await answerGate(page, false);
    await expect(page.getByTestId('gate-wrong')).toBeVisible();
    await expect(page.getByTestId('family-content')).toHaveCount(0);
    await expect(page.getByTestId('gate-question')).not.toHaveText(first);
    await answerGate(page, false); // no lockout: another try straight away
    await expect(page.getByTestId('family-content')).toHaveCount(0);
    await answerGate(page, true);
    await expect(page.getByTestId('family-content')).toBeVisible();
    await expect(page.getByTestId('summary')).toContainText('0 de 10 objetivos consolidados');
  });

  test('the question can be answered with the keyboard alone', async ({ page }) => {
    await gotoPractice(page);
    await page.goto('/#/familia');
    const text = await page.getByTestId('gate-question').innerText();
    const [, a, b] = /(\d) × (\d)/.exec(text)!;
    await expect(page.getByTestId('gate-input')).toBeFocused();
    await page.keyboard.type(String(Number(a) * Number(b)));
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('family-content')).toBeVisible();
  });

  test('a direct route and a reload ask the question; leaving and coming back asks again', async ({ page }) => {
    await gotoPractice(page);
    await page.goto('/#/familia/calendario');
    await expect(page.getByTestId('gate')).toBeVisible();
    await expect(page.getByTestId('calendar-view')).toHaveCount(0);
    await answerGate(page, true);
    await expect(page.getByTestId('calendar-view')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('gate')).toBeVisible();
    await expect(page.getByTestId('calendar-view')).toHaveCount(0);
    await answerGate(page, true);
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('start')).toBeVisible();
    expect(page.url()).not.toContain('familia');
    await page.getByTestId('family-link').click();
    await expect(page.getByTestId('gate')).toBeVisible();
  });

  test('there is no way into the panel during an exercise, and typing the address pauses it', async ({ page }) => {
    await startActivity(page);
    await expect(page.getByTestId('family-link')).toHaveCount(0);
    await expect(page.locator('a[href*="familia"]')).toHaveCount(0);
    await page.clock.runFor(240 * SECOND);
    await expect(page.getByTestId('remaining')).toContainText('06:00');
    const store = await readStore(page);
    const answered = store.attempts.length;

    await page.evaluate(() => {
      window.location.hash = '#/familia';
    });
    // React waits a moment before revealing a lazily loaded layer; the test clock is frozen.
    await page.clock.runFor(500);
    await expect(page.getByTestId('gate')).toBeVisible();
    await page.clock.runFor(120 * SECOND); // time passes behind the panel
    await answerGate(page, true);
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('resume')).toBeVisible();
    await expect(page.getByTestId('remaining')).toContainText('06:00'); // nothing was lost, nothing ran
    expect((await readStore(page)).attempts.length).toBe(answered);
    await page.getByTestId('resume').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
  });

  test('opening the panel and coming back records no attempts and no sessions', async ({ page }) => {
    await gotoPractice(page);
    const before = await readStore(page);
    await openFamily(page);
    await page.getByTestId('family-back').click();
    await expect(page.getByTestId('start')).toBeVisible();
    const after = await readStore(page);
    expect(after.attempts).toHaveLength(before.attempts.length);
    expect(after.sessions).toHaveLength(before.sessions.length);
  });
});

test.describe('progress (RF10)', () => {
  test('finishing an activity updates the objectives it worked', async ({ page }) => {
    await startActivity(page);
    for (let i = 0; i < 3; i++) {
      await answerCorrectly(page);
      await page.clock.runFor(2 * SECOND);
    }
    await page.clock.runFor(600 * SECOND);
    await page.getByTestId('finished').waitFor();
    await page.getByTestId('start-another').click();
    await page.getByTestId('start').waitFor();
    await page.getByTestId('family-link').click();
    await page.clock.runFor(500); // see above: the lazy panel is revealed by a timer
    await answerGate(page, true);
    await expect(page.getByTestId('progress-view')).toBeVisible();

    const store = await readStore(page);
    expect(store.attempts.length).toBeGreaterThanOrEqual(3);
    const worked: Record<string, number> = {};
    for (const a of store.attempts as unknown as Array<{ skill: string; level: number }>) {
      const key = `${a.skill}-${a.level}`;
      worked[key] = (worked[key] ?? 0) + 1;
    }
    for (const [objective, count] of Object.entries(worked)) {
      await expect(page.getByTestId(`objective-${objective}`).getByTestId('answered')).toHaveText(String(count));
    }
    // The ones not worked stay at zero and unassessed.
    await expect(page.getByTestId('objective-addition-2').getByTestId('answered')).toHaveText('0');
    await expect(page.getByTestId('objective-addition-2').getByTestId('status')).toHaveAttribute('data-status', 'unassessed');
  });

  test('unassessed and low are told apart, with detail and reason', async ({ page }) => {
    await gotoPractice(page);
    await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
    await seedMany(page, 'attempts', [
      ...answers('counting', 1, [true, true, true, true, false], 's1', '2026-03-02T10:00:00.000Z'),
      ...answers('comparison', 1, [true, false, false, false, false], 's1', '2026-03-02T10:01:00.000Z', 6),
    ]);
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await openFamily(page);

    const status = (id: string) => page.getByTestId(`objective-${id}`).getByTestId('status');
    await expect(status('comparison-1')).toContainText('Rendimiento bajo');
    await expect(status('comparison-2')).toContainText('Sin evaluar');
    await expect(status('comparison-2')).not.toContainText('bajo');
    await expect(status('comparison-1')).toHaveAttribute('data-status', 'low');
    await expect(status('comparison-2')).toHaveAttribute('data-status', 'unassessed');
    await expect(status('counting-1')).toContainText('Consolidado');
    await expect(page.getByTestId('summary')).toHaveText('1 de 10 objetivos consolidados · 10 %');
    const row = page.getByTestId('objective-comparison-1');
    await expect(row.getByTestId('answered')).toHaveText('5');
    await expect(row.getByTestId('hits')).toHaveText('1');
    await expect(row.getByTestId('decision')).toContainText('1 acierto');
    await expect(page.getByTestId('objective-comparison-2')).toContainText('Sin práctica todavía');
    await expect(page.getByTestId('placement')).toContainText('Diagnóstico inicial');
  });
});

test.describe('calendar (RF09)', () => {
  test.use({ timezoneId: 'Europe/Madrid' });

  async function seededCalendar(page: import('@playwright/test').Page) {
    // Friday 6 March 2026, 12:00 in Madrid.
    await page.clock.install({ time: new Date('2026-03-06T11:00:00Z') });
    await gotoPractice(page);
    await seedMany(page, 'sessions', [
      session('m', '2026-03-02T10:10:00.000Z', 600_000, 12), // Monday, done
      session('w1', '2026-03-04T09:10:00.000Z', 300_000, 3), // Wednesday, two activities
      session('w2', '2026-03-04T17:10:00.000Z', 120_000, 2),
    ]);
    await seedMany(page, 'attempts', [
      ...answers('counting', 1, [true, true, true, false, true, true, true, true, true, false, true, true], 'm', '2026-03-02T10:00:00.000Z'),
      ...answers('counting', 1, [true, false, true], 'w1', '2026-03-04T09:00:00.000Z'),
      ...answers('addition', 1, [false, true], 'w2', '2026-03-04T17:00:00.000Z'),
    ]);
    await page.reload();
    await page.getByTestId('screen').waitFor();
    await openFamily(page, 'calendario');
  }

  test('done and pending days differ by text and name; the detail shows programme, duration, attempts and hits', async ({ page }) => {
    await seededCalendar(page);
    const monday = page.getByTestId('day-2026-03-02');
    const tuesday = page.getByTestId('day-2026-03-03');
    await expect(monday).toContainText('Hecho');
    await expect(tuesday).toContainText('Pendiente');
    await expect(monday).toHaveAttribute('data-status', 'completed');
    await expect(tuesday).toHaveAttribute('data-status', 'pending');
    await expect(monday).toHaveAccessibleName(/completado/);
    await expect(tuesday).toHaveAccessibleName(/pendiente/);
    await expect(page.getByTestId('day-2026-03-06')).toHaveAttribute('aria-current', 'date');
    await expect(page.getByTestId('day-2026-03-07')).toHaveAttribute('data-status', 'future');
    await expect(page.getByTestId('day-2026-03-01')).toHaveAttribute('data-status', 'before-start');

    await monday.click();
    const detail = page.getByTestId('day-detail');
    await expect(detail.getByTestId('detail-program')).toHaveText('Matemáticas');
    await expect(detail.getByTestId('detail-duration')).toHaveText('10 min');
    await expect(detail.getByTestId('detail-attempts')).toHaveText('12');
    await expect(detail.getByTestId('detail-hits')).toHaveText('10');

    await page.getByTestId('day-2026-03-04').click(); // two activities add up
    await expect(detail.getByTestId('detail-duration')).toHaveText('7 min');
    await expect(detail.getByTestId('detail-attempts')).toHaveText('5');
    await expect(detail.getByTestId('detail-hits')).toHaveText('3');
  });

  test('a day without sessions shows the empty state', async ({ page }) => {
    await seededCalendar(page);
    await page.getByTestId('day-2026-03-03').click();
    await expect(page.getByTestId('day-empty')).toContainText('Ese día no hubo sesiones');
    await expect(page.getByTestId('detail-attempts')).toHaveCount(0);
  });

  test('the week view runs from Monday to Sunday and the month is navigable with the keyboard', async ({ page }) => {
    await seededCalendar(page);
    await page.getByTestId('view-week').click();
    const days = page.getByTestId('week-list').locator('[data-testid^="day-"]');
    await expect(days).toHaveCount(7);
    expect(await days.evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')))).toEqual([
      'day-2026-03-02', 'day-2026-03-03', 'day-2026-03-04', 'day-2026-03-05', 'day-2026-03-06', 'day-2026-03-07', 'day-2026-03-08',
    ]);
    await page.getByTestId('cal-next').click();
    await expect(page.getByTestId('week-list').locator('[data-testid^="day-"]').first()).toHaveAttribute('data-testid', 'day-2026-03-09');
    await page.getByTestId('view-month').click();
    await expect(page.getByTestId('cal-title')).toContainText('marzo de 2026');
    await page.getByTestId('day-2026-03-04').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('day-detail')).toHaveAttribute('data-day', '2026-03-04');
    await page.getByTestId('cal-today').click();
    await expect(page.getByTestId('day-detail')).toHaveAttribute('data-day', '2026-03-06');
  });
});

test.describe('layout and offline', () => {
  for (const [name, size] of [['escritorio', DESKTOP], ['tableta', TABLET]] as const) {
    test(`the panel fits without horizontal overflow (${name})`, async ({ page }) => {
      await page.setViewportSize(size);
      await gotoPractice(page);
      await seedMany(page, 'sessions', [session('s1', '2026-03-02T10:10:00.000Z', 600_000, 10)]);
      await seedMany(page, 'attempts', answers('counting', 1, [true, true, false, true, true], 's1', '2026-03-02T10:00:00.000Z'));
      await page.reload();
      await page.getByTestId('screen').waitFor();
      for (const section of ['progreso', 'calendario'] as const) {
        await openFamily(page, section);
        const overflow = await page.getByTestId('family-area').evaluate((el) => ({
          area: el.scrollWidth - el.clientWidth,
          main: document.querySelector('[data-testid="family-main"]')!.scrollWidth - document.querySelector('[data-testid="family-main"]')!.clientWidth,
        }));
        expect(overflow, section).toEqual({ area: 0, main: 0 });
        await page.getByTestId('family-back').click();
        await expect(page.getByTestId('family-area')).toHaveCount(0);
      }
    });
  }

  test('works offline once the app has been loaded', async ({ page, context }) => {
    await gotoPractice(page);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
    await context.setOffline(true);
    await page.goto('/#/familia/progreso');
    await page.reload();
    await expect(page.getByTestId('gate')).toBeVisible();
    await answerGate(page, true);
    await expect(page.getByTestId('progress-view')).toBeVisible();
    await page.getByTestId('tab-calendario').click();
    await expect(page.getByTestId('calendar-view')).toBeVisible();
  });
});
