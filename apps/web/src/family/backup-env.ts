/** The browser features the backup section uses, apart so tests can replace them. */
export interface BackupEnv {
  /** Hands a file to the system share sheet when it can take files. Resolves 'shared', 'cancelled', or 'unsupported'. */
  share(file: File): Promise<'shared' | 'cancelled' | 'unsupported'>;
  /** Saves a file through the browser's download. */
  download(file: File): void;
  /** Reloads the page so the child's screen reads the restored data. */
  reload(): void;
  lastBackupAt(): string | null;
  setLastBackupAt(iso: string): void;
  /** A note that survives the reload so the panel can say the restore worked. */
  setRestoredNote(on: boolean): void;
  restoredNote(): boolean;
}

const LAST_KEY = 'nubo.lastBackupAt';
const RESTORED_KEY = 'nubo.restoredNote';

const safe = <T,>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const browserBackupEnv: BackupEnv = {
  async share(file) {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return 'unsupported';
    if (!navigator.canShare({ files: [file] })) return 'unsupported';
    try {
      await navigator.share({ files: [file], title: 'Copia de seguridad de Nubo' });
      return 'shared';
    } catch (error) {
      return (error as { name?: string }).name === 'AbortError' ? 'cancelled' : 'unsupported';
    }
  },
  download(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  },
  reload: () => window.location.reload(),
  lastBackupAt: () => safe(() => window.localStorage.getItem(LAST_KEY), null),
  setLastBackupAt: (iso) => safe(() => window.localStorage.setItem(LAST_KEY, iso), undefined),
  setRestoredNote: (on) => safe(() => (on ? window.sessionStorage.setItem(RESTORED_KEY, '1') : window.sessionStorage.removeItem(RESTORED_KEY)), undefined),
  restoredNote: () => safe(() => window.sessionStorage.getItem(RESTORED_KEY) === '1', false),
};
