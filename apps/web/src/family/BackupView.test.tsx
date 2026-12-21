// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { UiProvider } from '@nubo/ui';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InMemoryAssessmentRepository, InMemoryRepository, ResilientRepository, type StorageHandle } from '../storage';
import { checksumOf, createBackupService } from '../storage/backup';
import { DB_VERSION, openNuboDb, type NuboDatabase } from '../storage/db';
import { BackupView } from './BackupView';
import type { BackupEnv } from './backup-env';
import { makeAnswers, makeSession } from './fixtures';

afterEach(cleanup);

let n = 0;
async function liveStorage(): Promise<{ storage: StorageHandle; db: NuboDatabase }> {
  const db = await openNuboDb(`backup-view-${++n}`);
  const practice = new InMemoryRepository();
  const storage: StorageHandle = {
    repository: new ResilientRepository(practice),
    assessment: new ResilientRepository(new InMemoryAssessmentRepository(practice)),
    persistent: true,
    backup: createBackupService(db),
  };
  return { storage, db };
}

function envWith(over: Partial<BackupEnv> = {}) {
  let last: string | null = null;
  const base = {
    share: vi.fn<BackupEnv['share']>(async () => 'unsupported'),
    download: vi.fn<BackupEnv['download']>(),
    reload: vi.fn<BackupEnv['reload']>(),
    lastBackupAt: () => last,
    setLastBackupAt: (iso: string) => void (last = iso),
    setRestoredNote: vi.fn<BackupEnv['setRestoredNote']>(),
    restoredNote: () => false,
  };
  return { ...base, ...over } as typeof base;
}

const readBlob = (b: Blob) =>
  new Promise<string>((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.readAsText(b);
  });

const NOW = () => new Date(2026, 2, 6, 12, 0);
const view = (storage: StorageHandle, env: BackupEnv, hasPractice = true) =>
  render(
    <UiProvider>
      <BackupView storage={storage} hasPractice={hasPractice} now={NOW} env={env} />
    </UiProvider>,
  );

const STORES = ['sessions', 'attempts', 'progress', 'assessment-sessions', 'assessment-attempts', 'purchases', 'wardrobe', 'challenges', 'messages', 'settings'];
function backupText(over: { dbVersion?: number; stores?: Record<string, unknown[]>; checksum?: string } = {}) {
  const stores = over.stores ?? Object.fromEntries(STORES.map((s) => [s, [] as unknown[]]));
  return JSON.stringify({
    format: 'nubo-backup',
    formatVersion: 1,
    appVersion: '0.0.0',
    dbVersion: over.dbVersion ?? DB_VERSION,
    exportedAt: '2026-03-01T09:00:00.000Z',
    stores,
    checksum: over.checksum ?? checksumOf(JSON.stringify(stores)),
  });
}
const completed = makeSession('done', { completedAt: '2026-03-01T09:10:00.000Z' });
const pick = (text: string) =>
  fireEvent.change(screen.getByTestId('backup-file'), { target: { files: [new File([text], 'copia.json', { type: 'application/json' })] } });

describe('Guardar copia', () => {
  it('downloads a file named with the day when the browser cannot share files, and remembers the date', async () => {
    const { storage } = await liveStorage();
    const env = envWith();
    view(storage, env);
    fireEvent.click(screen.getByTestId('backup-save-button'));
    await screen.findByText('Copia guardada: nubo-copia-2026-03-06.json.');
    const file = env.download.mock.calls[0]![0] as File;
    expect(file.name).toBe('nubo-copia-2026-03-06.json');
    expect(file.type).toBe('application/json');
    expect(JSON.parse(await readBlob(file)).format).toBe('nubo-backup');
    expect(screen.getByTestId('backup-last').textContent).toContain('2026');
    expect(screen.queryByTestId('backup-reminder')).toBeNull();
  });

  it('shares the file instead of downloading when the device can', async () => {
    const { storage } = await liveStorage();
    const env = envWith({ share: vi.fn<BackupEnv['share']>(async () => 'shared') });
    view(storage, env);
    fireEvent.click(screen.getByTestId('backup-save-button'));
    await screen.findByText('Copia compartida: nubo-copia-2026-03-06.json.');
    expect(env.download).not.toHaveBeenCalled();
  });

  it('records nothing and shows no error when the share sheet is cancelled', async () => {
    const { storage } = await liveStorage();
    const env = envWith({ share: vi.fn<BackupEnv['share']>(async () => 'cancelled') });
    view(storage, env);
    fireEvent.click(screen.getByTestId('backup-save-button'));
    await waitFor(() => expect((screen.getByTestId('backup-save-button') as HTMLButtonElement).disabled).toBe(false));
    expect(env.download).not.toHaveBeenCalled();
    expect(screen.queryByTestId('backup-save-result')).toBeNull();
    expect(screen.getByTestId('backup-last').textContent).toMatch(/Todavía no hay ninguna copia/);
  });

  it('says so when the copy cannot be prepared', async () => {
    const { storage } = await liveStorage();
    storage.backup = { ...storage.backup!, exportAll: async () => { throw new Error('boom'); } };
    view(storage, envWith());
    fireEvent.click(screen.getByTestId('backup-save-button'));
    expect((await screen.findByTestId('backup-save-result')).textContent).toMatch(/No se ha podido preparar la copia/);
  });
});

describe('Recordatorio', () => {
  it('suggests a first copy once there is practice, and stays quiet before', async () => {
    const { storage } = await liveStorage();
    view(storage, envWith(), true);
    expect(screen.getByTestId('backup-reminder').textContent).toMatch(/ninguna copia/);
    cleanup();
    view(storage, envWith(), false);
    expect(screen.queryByTestId('backup-reminder')).toBeNull();
  });

  it('reminds after two weeks but not before', async () => {
    const { storage } = await liveStorage();
    view(storage, envWith({ lastBackupAt: () => new Date(2026, 1, 10).toISOString() }));
    expect(screen.getByTestId('backup-reminder').textContent).toMatch(/Conviene guardar una nueva/);
    cleanup();
    view(storage, envWith({ lastBackupAt: () => new Date(2026, 1, 28).toISOString() }));
    expect(screen.queryByTestId('backup-reminder')).toBeNull();
    expect(screen.getByTestId('backup-last').textContent).toMatch(/Última copia/);
  });
});

describe('Restaurar copia', () => {
  async function withData() {
    const { storage, db } = await liveStorage();
    await db.put('sessions', { ...completed, id: 'keep' } as never);
    return { storage, db };
  }

  it('shows the summary, replaces the data only after the explicit confirmation, then reloads', async () => {
    const { storage, db } = await withData();
    const env = envWith();
    view(storage, env);
    const stores = Object.fromEntries(STORES.map((s) => [s, [] as unknown[]]));
    stores.sessions = [completed, { ...completed, id: 'two' }];
    stores.attempts = makeAnswers('counting', 1, [true, true, true, false, true], { sessionId: 'done', at: '2026-03-01T09:00:00.000Z' });
    pick(backupText({ stores }));
    await screen.findByTestId('backup-summary');
    expect(screen.getByTestId('summary-activities').textContent).toBe('2');
    expect(Number(screen.getByTestId('summary-stars').textContent)).toBeGreaterThan(0);
    expect(screen.getByTestId('summary-date').textContent).toMatch(/2026/);
    expect(screen.getByTestId('backup-warning').textContent).toMatch(/REEMPLAZA/);
    // nothing changed yet
    expect((await db.getAll('sessions')).map((s) => s.id)).toEqual(['keep']);
    fireEvent.click(screen.getByTestId('backup-confirm'));
    await waitFor(() => expect(env.reload).toHaveBeenCalled());
    expect((await db.getAll('sessions')).map((s) => s.id).sort()).toEqual(['done', 'two']);
    expect(await db.count('attempts')).toBe(5);
    expect(env.setRestoredNote).toHaveBeenCalledWith(true);
  });

  it('cancelling changes nothing', async () => {
    const { storage, db } = await withData();
    const env = envWith();
    view(storage, env);
    pick(backupText());
    await screen.findByTestId('backup-summary');
    fireEvent.click(screen.getByTestId('backup-cancel'));
    expect(screen.queryByTestId('backup-summary')).toBeNull();
    expect(screen.getByTestId('backup-restore-result').textContent).toMatch(/No se ha cambiado nada/);
    expect((await db.getAll('sessions')).map((s) => s.id)).toEqual(['keep']);
    expect(env.reload).not.toHaveBeenCalled();
  });

  it.each([
    ['a file that is not JSON', 'esto no es una copia', /incompleto o no es una copia/],
    ['a damaged file', backupText({ checksum: 'crc32:00000000:2' }), /dañado o se ha modificado/],
    ['a file from a newer version', backupText({ dbVersion: DB_VERSION + 1 }), /versión más nueva de Nubo/],
    ['a file with repeated records', backupText({ stores: { ...Object.fromEntries(STORES.map((s) => [s, []])), sessions: [completed, completed] } }), /no válidos o repetidos/],
  ])('rejects %s with a reason and no summary, leaving the data', async (_n, text, message) => {
    const { storage, db } = await withData();
    view(storage, envWith());
    pick(text);
    const alert = await screen.findByTestId('backup-restore-result');
    expect(alert.textContent).toMatch(message);
    expect(alert.getAttribute('role')).toBe('alert');
    expect(screen.queryByTestId('backup-summary')).toBeNull();
    expect((await db.getAll('sessions')).map((s) => s.id)).toEqual(['keep']);
  });

  it('refuses while an activity is on the go', async () => {
    const { storage, db } = await liveStorage();
    await db.put('sessions', { ...completed, id: 'run', status: 'in_progress', completedAt: null, currentExercise: { id: 'e' } } as never);
    view(storage, envWith());
    pick(backupText());
    expect((await screen.findByTestId('backup-restore-result')).textContent).toMatch(/a medias/);
    expect(screen.queryByTestId('backup-summary')).toBeNull();
    expect(await db.count('sessions')).toBe(1);
  });

  it('shows the failure and keeps the data when applying fails', async () => {
    const { storage, db } = await withData();
    storage.backup = { ...storage.backup!, apply: async () => { throw new Error('quota'); } };
    const env = envWith();
    view(storage, env);
    pick(backupText());
    await screen.findByTestId('backup-summary');
    fireEvent.click(screen.getByTestId('backup-confirm'));
    expect((await screen.findByTestId('backup-restore-result')).textContent).toMatch(/No se ha podido restaurar/);
    expect(env.reload).not.toHaveBeenCalled();
    expect((await db.getAll('sessions')).map((s) => s.id)).toEqual(['keep']);
  });

  it('says the restore worked after the reload', async () => {
    const { storage } = await liveStorage();
    view(storage, envWith({ restoredNote: () => true }));
    expect(screen.getByTestId('backup-restore-result').textContent).toMatch(/La copia se ha restaurado/);
  });

  it('has labelled controls', async () => {
    const { storage } = await liveStorage();
    view(storage, envWith());
    expect(screen.getByLabelText('Archivo de copia (.json)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Guardar copia' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Restaurar copia' })).toBeTruthy();
  });
});

describe('without device storage', () => {
  it('explains there is nothing to copy', () => {
    view({ repository: new ResilientRepository(new InMemoryRepository()), persistent: false }, envWith());
    expect(screen.getByTestId('backup-no-storage')).toBeTruthy();
    expect(screen.queryByTestId('backup-save-button')).toBeNull();
  });
});
