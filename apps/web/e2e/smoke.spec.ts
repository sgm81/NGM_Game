import { expect, test, type Locator } from '@playwright/test';
import { gotoPractice, solutionOptionId } from './helpers';

async function expectTouchTarget(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box, 'element is visible').not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
}

test('loads the app and shows the start button of the assessment on a first visit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Nubo' })).toBeVisible();
  await expect(page.getByTestId('assessment-start')).toBeVisible();
  await expectTouchTarget(page.getByTestId('assessment-start'));
});

test('shows the start button of the practice once the assessment is done', async ({ page }) => {
  await gotoPractice(page);
  await expect(page.getByRole('heading', { name: 'Nubo' })).toBeVisible();
  await expect(page.getByTestId('start')).toBeVisible();
  await expectTouchTarget(page.getByTestId('start'));
});

test('an activity shows one exercise with large touch targets', async ({ page }) => {
  await page.clock.install();
  await gotoPractice(page);
  await page.getByTestId('start').click();
  await expect(page.getByTestId('prompt')).toHaveText(/¿Cuánt(as|os) .+ hay\?/);
  await expect(page.getByTestId('remaining')).toContainText('10:00');
  const options = page.locator('[data-testid^="option-"]');
  await expect(options).toHaveCount(4);
  for (const option of await options.all()) await expectTouchTarget(option);
  await expectTouchTarget(page.getByTestId('pause'));
});

test('controls have a visible focus indicator', async ({ page }) => {
  await gotoPractice(page);
  await page.getByTestId('start').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const outline = await page
    .getByTestId('start')
    .evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, width: parseFloat(getComputedStyle(el).outlineWidth) }));
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThanOrEqual(3); // our own ring, not the browser default
});

test('a correct answer shows a mark that is not only a color', async ({ page }) => {
  await page.clock.install();
  await gotoPractice(page);
  await page.getByTestId('start').click();
  await page.getByTestId(`option-${await solutionOptionId(page)}`).click();
  await expect(page.getByTestId('feedback')).toContainText('✓');
});
