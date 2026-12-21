import { expect, test } from '@playwright/test';
import { DESKTOP, SECOND, TABLET, gotoPractice, installFakeVoice, installPausedClock, readStore, settleVoice, spoken } from './helpers';
import { finishActivityWith12Stars } from './points-helpers';
import { enterWorld, expectCleanLayout, openDoneDay, usedMs } from './world-helpers';

test.use({ timezoneId: 'Europe/Madrid' });

const MIN = 60 * SECOND;

test.describe('the circus corner (RF17)', () => {
  test('is locked before practising: the link says why and a direct address never opens the play space', async ({ page }) => {
    await installFakeVoice(page);
    await installPausedClock(page);
    const link = page.getByTestId('world-link');
    await expect(link).toHaveAttribute('data-state', 'closed');
    await link.click();
    await expect(page.getByTestId('world-link-hint')).toHaveText('El circo abre cuando terminas tu actividad.');
    await settleVoice(page);
    expect(await spoken(page)).toContain('El circo abre cuando terminas tu actividad.');
    expect(new URL(page.url()).hash).toBe('');

    await page.evaluate(() => {
      window.location.hash = '#/mundo';
    });
    await page.clock.runFor(500);
    await expect(page.getByTestId('world-closed')).toContainText('El circo abre cuando terminas tu actividad.');
    await expect(page.getByTestId('world-ballerina')).toHaveCount(0);
    await expect(page.getByTestId('world-prop-drum')).toHaveCount(0);
    await page.getByTestId('world-back').click();
    await expect(page.getByTestId('start')).toBeVisible();
    expect(await usedMs(page)).toBeNull();
  });

  test('there is no way in during an exercise or a pause', async ({ page }) => {
    await installPausedClock(page);
    await page.getByTestId('start').click();
    await expect(page.getByTestId('prompt')).toBeVisible();
    await expect(page.getByTestId('world-link')).toHaveCount(0);
    await page.getByTestId('pause').click();
    await expect(page.getByTestId('resume')).toBeVisible();
    await expect(page.getByTestId('world-link')).toHaveCount(0);
  });

  test('opens after completing an activity; playing, speaking, a natural end with a goodbye, and back; the stars do not change', async ({ page }) => {
    await installFakeVoice(page);
    const outside: string[] = [];
    await finishActivityWith12Stars(page);
    page.on('request', (request) => {
      if (new URL(request.url()).origin !== new URL(page.url()).origin) outside.push(request.url());
    });
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'open');
    await expect(page.getByTestId('stars-balance')).toHaveText('Ahora tienes 12 estrellas.');
    await enterWorld(page);
    await expect(page.getByTestId('world')).toHaveAttribute('data-state', 'playing');
    await expect(page.getByTestId('world-area').locator('a, form, input, textarea')).toHaveCount(0);
    await settleVoice(page);
    expect(await spoken(page)).toContain('Este es tu rincón del circo. ¡Toca lo que quieras!');

    // the ballerina: four poses in turn, each said aloud
    const dancer = page.getByTestId('world-ballerina');
    const poses: string[] = [];
    for (let i = 0; i < 4; i++) {
      await dancer.click();
      poses.push((await dancer.getAttribute('data-pose'))!);
      await settleVoice(page);
    }
    expect(poses).toEqual(['pirouette', 'celebrate', 'greet', 'encourage']);
    expect(await spoken(page)).toEqual(expect.arrayContaining(['¡Una vuelta!', '¡Brazos arriba!', '¡Hola, hola!', '¡Una reverencia!']));
    await page.clock.runFor(2 * SECOND);
    await expect(dancer).toHaveAttribute('data-pose', 'idle');

    await page.getByTestId('world-nubo').click();
    await expect(page.getByTestId('world-nubo')).toHaveAttribute('data-taps', '1');
    for (const id of ['drum', 'bell', 'balloons']) {
      await page.getByTestId(`world-prop-${id}`).click();
      await expect(page.getByTestId(`world-prop-${id}`)).toHaveAttribute('data-taps', '1');
      await settleVoice(page);
    }
    expect(await spoken(page)).toEqual(expect.arrayContaining(['¡Nubo flota!', '¡Pum, pum!', '¡Din, don!', '¡Pop, pop!']));

    // the visit has an end: a calm warning, then a goodbye, and the game is gone
    await page.clock.runFor(4 * MIN + 30 * SECOND);
    await expect(page.getByTestId('world')).toHaveAttribute('data-state', 'winding-down');
    await expect(page.getByTestId('world-winding')).toHaveText('Nubo tiene un poquito de sueño.');
    await page.clock.runFor(30 * SECOND);
    await expect(page.getByTestId('world')).toHaveAttribute('data-state', 'over');
    await expect(page.getByTestId('world-goodbye')).toContainText('¡Qué rato tan bonito!');
    await settleVoice(page, 1500);
    expect(await spoken(page)).toContain('¡Qué rato tan bonito! Hasta pronto.');
    await expect(page.getByTestId('world-ballerina')).toHaveCount(0);
    await expect(page.getByTestId('world-prop-drum')).toHaveCount(0);
    await expect(page.getByTestId('world-back')).toHaveCount(1);
    await page.clock.runFor(MIN); // more time does not bring it back
    await expect(page.getByTestId('world')).toHaveAttribute('data-state', 'over');
    expect((await usedMs(page))!.usedMs).toBe(5 * MIN);

    await page.getByTestId('world-back').click();
    await expect(page.getByTestId('finished')).toBeVisible();
    await expect(page.getByTestId('stars-balance')).toHaveText('Ahora tienes 12 estrellas.');
    await expect(page.getByTestId('wardrobe-link-balance')).toHaveText('12');
    expect(outside).toEqual([]);
    const store = await readStore(page);
    expect(store.attempts).toHaveLength(4);

    // a second visit the same day lasts what is left, and then the day's time is used up
    await enterWorld(page);
    await expect(page.getByTestId('world-time')).toHaveAttribute('aria-valuemax', String(5 * 60));
    await page.clock.runFor(5 * MIN);
    await expect(page.getByTestId('world')).toHaveAttribute('data-state', 'over');
    await page.getByTestId('world-back').click();
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'closed');
    await page.getByTestId('world-link').click();
    await expect(page.getByTestId('world-link-hint')).toHaveText('Hoy ya has jugado mucho. ¡Mañana más!');
  });

  test('leaving early charges only the time used, and Volver returns to the welcome it came from', async ({ page }) => {
    await openDoneDay(page);
    await page.getByTestId('start-another').click();
    await expect(page.getByTestId('start')).toBeVisible();
    await expect(page.getByTestId('world-link')).toHaveAttribute('data-state', 'open');
    await enterWorld(page);
    await page.clock.runFor(60 * SECOND);
    await page.getByTestId('world-back').click();
    await expect(page.getByTestId('start')).toBeVisible();
    const used = (await usedMs(page))!;
    expect(used.day).toBe('2026-03-04');
    expect(used.usedMs).toBeGreaterThanOrEqual(60 * SECOND);
    expect(used.usedMs).toBeLessThanOrEqual(62 * SECOND);
  });

  test('the sound switch silences the props and the choice is the activity screen\'s too', async ({ page }) => {
    await installFakeVoice(page);
    await openDoneDay(page);
    await page.getByTestId('start-another').click();
    await page.getByTestId('world-link').click();
    await page.clock.runFor(500);
    await expect(page.getByTestId('world-prop-drum')).toBeVisible();
    await page.getByTestId('world-sound-toggle').click();
    await expect(page.getByTestId('world-sound-toggle')).toHaveAttribute('aria-pressed', 'false');
    const before = (await spoken(page)).length;
    await page.getByTestId('world-prop-bell').click();
    await settleVoice(page);
    expect((await spoken(page)).length).toBe(before);
    await expect(page.getByTestId('world-prop-bell')).toHaveAttribute('data-taps', '1');
    await page.getByTestId('world-back').click();
    await expect(page.getByTestId('sound-toggle')).toHaveAttribute('aria-pressed', 'false');
  });

  test('with reduced motion there are no particles, and a touch still shows a halo', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDoneDay(page);
    await enterWorld(page);
    await page.getByTestId('world-nubo').click();
    await page.getByTestId('world-prop-drum').click();
    await expect(page.locator('[data-sparkle]')).toHaveCount(0);
    await expect(page.locator('.world-halo')).toHaveCount(2);
  });
});

for (const [name, size] of [
  ['escritorio 1280×800', DESKTOP],
  ['tableta vertical 820×1180', TABLET],
] as const) {
  test(`layout without scroll or overlaps while playing, at the warning and at the goodbye (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page);
    await enterWorld(page);
    const playing = ['world-nubo', 'world-ballerina', 'world-prop-drum', 'world-prop-bell', 'world-prop-balloons', 'world-back', 'world-sound-toggle', 'world-time'];
    await expectCleanLayout(page, playing);
    // a button must be big enough to touch
    for (const id of ['world-nubo', 'world-ballerina', 'world-prop-drum', 'world-prop-bell', 'world-prop-balloons', 'world-back']) {
      const box = (await page.getByTestId(id).boundingBox())!;
      expect(Math.min(box.width, box.height), id).toBeGreaterThanOrEqual(44);
    }
    await page.getByTestId('world-ballerina').click();
    await page.getByTestId('world-prop-balloons').click();
    await expectCleanLayout(page, playing);

    await page.clock.runFor(4 * MIN + 40 * SECOND);
    await expect(page.getByTestId('world-winding')).toBeVisible();
    await expectCleanLayout(page, [...playing, 'world-winding']);

    await page.clock.runFor(MIN);
    await expect(page.getByTestId('world-goodbye')).toBeVisible();
    await expectCleanLayout(page, ['world-nubo-still', 'world-ballerina-still', 'world-goodbye', 'world-sound-toggle', 'world-time']);
  });

  test(`layout of the locked screen (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page, { done: false });
    await page.evaluate(() => {
      window.location.hash = '#/mundo';
    });
    await page.clock.runFor(500);
    await expect(page.getByTestId('world-closed')).toBeVisible();
    await expectCleanLayout(page, ['world-closed', 'world-nubo-still', 'world-ballerina-still', 'world-sound-toggle']);
  });
}

for (const [name, size] of [
  ['escritorio 1280×800', DESKTOP],
  ['tableta vertical 820×1180', TABLET],
] as const) {
  test(`the ballerina keeps her proportions in every pose (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    await openDoneDay(page);
    await enterWorld(page);
    for (let i = 0; i < 4; i++) {
      await page.getByTestId('world-ballerina').click();
      await page.clock.runFor(1200); // past the spin: the pose is settled
      const shape = await page.evaluate(() => {
        const svg = document.querySelector('[data-testid="world-ballerina"] svg')!.getBoundingClientRect();
        const figure = document.querySelector('[data-testid="world-ballerina"] [data-part="figure"]') as SVGGraphicsElement;
        const m = new DOMMatrix(getComputedStyle(figure).transform === 'none' ? undefined : getComputedStyle(figure).transform);
        return { ratio: svg.width / svg.height, scaleX: m.a, scaleY: m.d };
      });
      // the base drawing is 100×150
      expect(Math.abs(shape.ratio - 100 / 150), `pose ${i}`).toBeLessThan(0.01);
      expect(Math.abs(shape.scaleX - shape.scaleY), `pose ${i} is squeezed`).toBeLessThan(0.02);
      await page.clock.runFor(1000);
    }
  });
}
