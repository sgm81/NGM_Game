import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP,
  SECOND,
  TABLET,
  answerCorrectly,
  answerWrongly,
  startActivity,
} from './helpers';

/** Parses any computed CSS color into [r, g, b, a]. */
async function allColors(page: Page) {
  return page.evaluate(() => {
    const out: Array<{ tag: string; prop: string; rgb: number[] }> = [];
    const props = ['color', 'backgroundColor', 'borderTopColor', 'outlineColor', 'fill', 'stroke'] as const;
    const canvas = document.createElement('canvas').getContext('2d')!;
    for (const el of Array.from(document.querySelectorAll('body, body *'))) {
      const style = getComputedStyle(el);
      for (const prop of props) {
        const value = style[prop];
        if (!value || value === 'none' || value === 'transparent') continue;
        canvas.fillStyle = '#000000';
        canvas.fillStyle = value;
        const hex = canvas.fillStyle as string;
        const m = /^#([0-9a-f]{6})$/i.exec(hex);
        if (m) {
          const n = parseInt(m[1]!, 16);
          out.push({ tag: el.tagName, prop, rgb: [(n >> 16) & 255, (n >> 8) & 255, n & 255] });
        }
      }
    }
    return out;
  });
}

/** True for saturated reds, the "alarm" hues (about 345°–8°). */
function isAlarmRed([r, g, b]: number[]) {
  const max = Math.max(r!, g!, b!);
  const min = Math.min(r!, g!, b!);
  if (max === 0 || (max - min) / max < 0.55) return false;
  if (max !== r) return false;
  const hue = (((g! - b!) / (max - min)) * 60 + 360) % 360;
  return hue >= 345 || hue <= 8;
}

test.describe('typography', () => {
  test('numeric options are at least 40 px in 820×1180', async ({ page }) => {
    await page.setViewportSize(TABLET);
    await startActivity(page);
    const options = page.locator('[data-testid^="option-"]');
    await expect(options).toHaveCount(5);
    for (const option of await options.all()) {
      const px = await option.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(40);
    }
  });

  test('the font is Fredoka, served from the same origin', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const family = await page.getByRole('heading', { name: 'Nubo', exact: true }).evaluate((el) => getComputedStyle(el).fontFamily);
    expect(family).toContain('Fredoka');
    const loaded = await page.evaluate(() =>
      Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => f.family),
    );
    expect(loaded.join(' ')).toContain('Fredoka');
  });
});

test.describe('feedback (D8)', () => {
  test('a correct answer: sparkles, check mark, celebrating mascot', async ({ page }) => {
    await startActivity(page);
    await expect(page.getByTestId('mascot')).toHaveAttribute('data-mascot', 'wait');
    await answerCorrectly(page);
    await expect(page.getByTestId('sparkles')).toBeVisible();
    await expect(page.locator('[data-testid="sparkles"] [data-sparkle]')).toHaveCount(12);
    await expect(page.getByTestId('feedback')).toContainText('✓');
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await expect(page.getByTestId('mascot')).toHaveAttribute('data-mascot', 'celebrate');
    await expect(page.locator('[data-state="chosen-correct"] [data-icon="check"]')).toBeVisible();
  });

  test('a wrong answer: encouragement, cloud icon, correct option highlighted, no alarm red', async ({ page }) => {
    await startActivity(page);
    await answerWrongly(page);
    await expect(page.getByTestId('feedback')).toContainText('¡Casi!');
    await expect(page.getByTestId('feedback')).toContainText('Era el');
    await expect(page.getByTestId('mascot')).toHaveAttribute('data-mascot', 'encourage');
    await expect(page.locator('[data-state="chosen-wrong"] [data-icon="cloud-question"]')).toBeVisible();
    await expect(page.locator('[data-state="solution"] [data-icon="check"]')).toBeVisible();
    await expect(page.getByTestId('sparkles')).toHaveCount(0);
    const reds = (await allColors(page)).filter((c) => isAlarmRed(c.rgb));
    expect(reds, 'no alarm red anywhere').toEqual([]);
  });

  test('the result can be told apart with the page in grayscale', async ({ page }) => {
    await startActivity(page);
    await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });
    await answerWrongly(page);
    // Without color, the answer is still told by icons and text.
    await expect(page.locator('[data-state="chosen-wrong"] [data-icon="cloud-question"]')).toBeVisible();
    await expect(page.locator('[data-state="solution"] [data-icon="check"]')).toBeVisible();
    await expect(page.locator('[data-state="chosen-wrong"]')).toContainText('Lo intentamos otra vez');
    await expect(page.locator('[data-state="solution"]')).toContainText('Esta era la respuesta');
    await expect(page.getByTestId('feedback')).toContainText(/Era el \d/);
    await expect(page.locator('html')).toHaveCSS('filter', 'grayscale(1)');
  });

  test('Pause responds in the middle of a celebration', async ({ page }) => {
    await startActivity(page);
    await answerCorrectly(page);
    await expect(page.getByTestId('sparkles')).toBeVisible();
    await page.getByTestId('pause').click({ timeout: 2000 });
    await expect(page.getByTestId('screen')).toHaveAttribute('data-state', 'paused');
    await expect(page.getByTestId('mascot')).toHaveAttribute('data-mascot', 'rest');
  });
});

test.describe('mascot layout (D5)', () => {
  for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
    test(`the mascot does not overlap options, Pause or the star path at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await startActivity(page);
      await page.clock.runFor(120 * SECOND);
      const mascot = await page.getByTestId('mascot-zone').boundingBox();
      expect(mascot).not.toBeNull();
      const targets = [
        page.getByTestId('pause'),
        page.getByTestId('star-path'),
        page.getByTestId('prompt'),
        ...(await page.locator('[data-testid^="option-"]').all()),
      ];
      for (const target of targets) {
        const box = (await target.boundingBox())!;
        const overlaps =
          box.x < mascot!.x + mascot!.width &&
          box.x + box.width > mascot!.x &&
          box.y < mascot!.y + mascot!.height &&
          box.y + box.height > mascot!.y;
        expect(overlaps, `overlaps ${JSON.stringify(box)} vs ${JSON.stringify(mascot)}`).toBe(false);
      }
    });
  }
});

test.describe('decorations stay in the safe zone', () => {
  for (const [name, size] of [['1280×800', DESKTOP], ['820×1180', TABLET]] as const) {
    test(`islands and clouds never touch the content at ${name}`, async ({ page }) => {
      await page.setViewportSize(size);
      await startActivity(page);
      await answerWrongly(page); // the tallest state: feedback and Pause both visible
      await expect(page.getByTestId('feedback')).toBeVisible();
      const content = [
        page.locator('header'),
        page.getByTestId('mascot-zone'),
        page.getByTestId('prompt'),
        page.getByTestId('feedback'),
        page.getByTestId('pause'),
        ...(await page.locator('[data-testid^="option-"]').all()),
      ];
      const boxes = [];
      for (const c of content) boxes.push((await c.boundingBox())!);
      const decorations = await page.locator('[data-decoration]').all();
      expect(decorations.length).toBeGreaterThan(0);
      for (const decoration of decorations) {
        const d = (await decoration.boundingBox())!;
        for (const b of boxes) {
          const overlaps =
            d.x < b.x + b.width && d.x + d.width > b.x && d.y < b.y + b.height && d.y + d.height > b.y;
          expect(overlaps, `decoration ${JSON.stringify(d)} overlaps content ${JSON.stringify(b)}`).toBe(false);
        }
      }
    });
  }
});

test.describe('star path', () => {
  test('lights up with active time and keeps its progressbar semantics', async ({ page }) => {
    await startActivity(page);
    await page.clock.runFor(300 * SECOND);
    const bar = page.getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-valuenow', '300');
    await expect(bar).toHaveAttribute('aria-valuemax', '600');
    await expect(bar).toHaveAttribute('data-progress', '0.500');
    await expect(page.locator('[data-lit]')).toHaveCount(0); // a trail, not scoring stars
    await expect(page.getByTestId('star-path-fill')).toHaveCSS('width', /.+/);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no sparkles after a correct answer, but message and icon stay', async ({ page }) => {
    await startActivity(page);
    await answerCorrectly(page);
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await expect(page.getByTestId('feedback').locator('[data-icon="check"]')).toBeVisible();
    await expect(page.locator('[data-state="chosen-correct"] [data-icon="check"]')).toBeVisible();
    await expect(page.getByTestId('sparkles')).toHaveCount(0);
    await expect(page.locator('[data-sparkle]')).toHaveCount(0);
    const animated = await page.getByTestId('mascot').evaluate((el) => getComputedStyle(el).animationName);
    expect(animated).toBe('none');
  });
});

test.describe('external requests (D9)', () => {
  test('loading and a full activity only request the app origin', async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const foreign: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) return;
      if (new URL(url).origin !== origin) foreign.push(url);
    });
    await startActivity(page);
    await answerCorrectly(page);
    await page.clock.runFor(2 * SECOND);
    await answerWrongly(page);
    await page.clock.runFor(2 * SECOND);
    await page.getByTestId('pause').click();
    await page.getByTestId('resume').click();
    await page.clock.runFor(600 * SECOND);
    await expect(page.getByTestId('finished')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(foreign).toEqual([]);
  });
});

test.describe('touch tablet emulation', () => {
  test.use({ viewport: TABLET, hasTouch: true, isMobile: true });

  test('a whole round can be played with taps', async ({ page }) => {
    await startActivity(page);
    const prompt = await page.getByTestId('prompt').innerText();
    const target = prompt.match(/\d/)![0];
    await page.getByTestId(`option-n${target}`).tap();
    await expect(page.getByTestId('feedback')).toContainText('¡Magia!');
    await page.getByTestId('pause').tap();
    await expect(page.getByTestId('screen')).toHaveAttribute('data-state', 'paused');
    await page.getByTestId('resume').tap();
    await expect(page.getByTestId('prompt')).toBeVisible();
  });
});
