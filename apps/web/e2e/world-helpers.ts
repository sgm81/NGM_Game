import { expect, type Page } from '@playwright/test';
import { gotoPractice } from './helpers';
import { answers, session } from './family-helpers';
import { seedStoreMany } from './points-helpers';

export const TODAY_NOON = '2026-03-04T11:00:00Z';

/** Opens the app on a day (4 March 2026, Madrid) whose activity is already completed: it opens on the finish screen. */
export async function openDoneDay(page: Page, options: { done?: boolean } = {}) {
  await page.clock.install({ time: new Date(TODAY_NOON) });
  await gotoPractice(page);
  if (options.done !== false) {
    await seedStoreMany(page, 'sessions', [session('done-today', '2026-03-04T09:10:00.000Z', 600_000, 6)]);
    await seedStoreMany(page, 'attempts', answers('counting', 1, [true, true, false, true, true, true], 'done-today', '2026-03-04T09:00:00.000Z'));
    await page.reload();
    await page.getByTestId('finished').waitFor();
  }
}

/** Opens the circus corner from the screen that offers it, and waits for the lazily loaded layer. */
export async function enterWorld(page: Page) {
  await page.getByTestId('world-link').click();
  await page.clock.runFor(500);
  await expect(page.getByTestId('world')).toBeVisible();
  await expect(page.getByTestId('world')).not.toHaveAttribute('data-state', 'loading');
}

/** What the child sees of the usage counter of the day (kept in the device's localStorage). */
export const usedMs = (page: Page) =>
  page.evaluate(() => {
    const raw = localStorage.getItem('nubo.world.usage');
    return raw ? (JSON.parse(raw) as { day: string; usedMs: number }) : null;
  });

/** Gives the character of a screenshot or a layout check: boxes of what is on the screen of the world. */
export async function worldBoxes(page: Page, testIds: string[]) {
  const boxes: Record<string, { x: number; y: number; width: number; height: number }> = {};
  for (const id of testIds) {
    const element = page.getByTestId(id).first();
    if ((await element.count()) === 0) continue;
    const box = await element.boundingBox();
    if (box) boxes[id] = box;
  }
  return boxes;
}

/** The screen of the world does not scroll, and none of the listed boxes overlaps another or leaves the window. */
export async function expectCleanLayout(page: Page, testIds: string[]) {
  const size = page.viewportSize()!;
  const scroll = await page.evaluate(() => {
    const area = document.querySelector<HTMLElement>('[data-testid="world-area"]')!;
    return {
      areaOverflowY: area.scrollHeight - area.clientHeight,
      areaOverflowX: area.scrollWidth - area.clientWidth,
      pageOverflowY: document.documentElement.scrollHeight - window.innerHeight,
      pageOverflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(scroll.areaOverflowY, 'world scrolls vertically').toBeLessThanOrEqual(0);
  expect(scroll.areaOverflowX, 'world scrolls horizontally').toBeLessThanOrEqual(0);
  expect(scroll.pageOverflowY, 'page scrolls vertically').toBeLessThanOrEqual(0);
  expect(scroll.pageOverflowX, 'page scrolls horizontally').toBeLessThanOrEqual(0);
  const boxes = Object.entries(await worldBoxes(page, testIds));
  expect(boxes.length).toBeGreaterThan(2);
  for (const [id, b] of boxes) {
    expect(b.x, `${id} left`).toBeGreaterThanOrEqual(-0.5);
    expect(b.y, `${id} top`).toBeGreaterThanOrEqual(-0.5);
    expect(b.x + b.width, `${id} right`).toBeLessThanOrEqual(size.width + 0.5);
    expect(b.y + b.height, `${id} bottom`).toBeLessThanOrEqual(size.height + 0.5);
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const [ai, a] = boxes[i]!;
      const [bi, b] = boxes[j]!;
      const apart = a.x + a.width <= b.x + 0.5 || b.x + b.width <= a.x + 0.5 || a.y + a.height <= b.y + 0.5 || b.y + b.height <= a.y + 0.5;
      expect(apart, `${ai} overlaps ${bi}`).toBe(true);
    }
  }
}
