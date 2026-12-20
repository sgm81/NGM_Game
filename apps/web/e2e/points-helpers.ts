import { expect, type Page } from '@playwright/test';
import { SECOND, answerCorrectly, answerWrongly, startActivity } from './helpers';

/** Writes objects into any store of the app's IndexedDB (the app must have been opened once). */
export async function seedStoreMany(page: Page, store: string, values: unknown[]) {
  await page.evaluate(
    async ({ name, items }) => {
      const open = indexedDB.open('nubo');
      const db: IDBDatabase = await new Promise((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(name, 'readwrite');
        for (const item of items) tx.objectStore(name).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    },
    { name: store, items: values },
  );
}

export async function readAll<T>(page: Page, store: string): Promise<T[]> {
  return page.evaluate(async (name) => {
    const open = indexedDB.open('nubo');
    const db: IDBDatabase = await new Promise((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const rows = await new Promise<unknown[]>((resolve, reject) => {
      const request = db.transaction(name).objectStore(name).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();
    return rows as never;
  }, store);
}

/** Answers 3 right and 1 wrong, then lets the ten minutes run out: 4 + 3 + 5 = 12 stars. */
export async function finishActivityWith12Stars(page: Page) {
  await startActivity(page);
  for (let i = 0; i < 3; i++) {
    await answerCorrectly(page);
    await page.clock.runFor(2 * SECOND);
  }
  await answerWrongly(page);
  await page.clock.runFor(2 * SECOND);
  await page.clock.runFor(600 * SECOND);
  await page.getByTestId('finished').waitFor();
}

export async function openCamerino(page: Page) {
  await page.getByTestId('wardrobe-link').click();
  await page.clock.runFor(500); // the lazily loaded layer is revealed by a timer; the test clock is frozen
  await expect(page.getByTestId('wardrobe')).toBeVisible();
  await expect(page.getByTestId('item-tutu-violet')).toBeVisible();
}

