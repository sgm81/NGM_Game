import { SUBJECTS, type Subject } from '@nubo/milestones-engine';
import { MagicButton, Notice, Panel } from '@nubo/ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { StorageHandle } from '../storage';
import { AdultGate } from './AdultGate';
import { CalendarView } from './CalendarView';
import { DiplomasView } from './DiplomasView';
import { ResourcesView } from './ResourcesView';
import { diplomasPanel } from '../diplomas/strings';
import { StarsView } from './StarsView';
import { loadPanelData, type PanelData } from './panel-data';
import { ProgressView } from './ProgressView';
import { progressView } from './progress-view';
import { supportReport } from './support-report';
import { familyHref, leaveFamily, type Section } from './route';
import { family } from './strings';
import { starsPanel } from '../wardrobe/strings';
import { adult } from '../challenges/strings';
import { EMPTY_DATA, loadChallengesData, type ChallengesData } from '../challenges/service';
import { ChallengesView } from './ChallengesView';
import { MessagesView } from './MessagesView';
import { BackupView } from './BackupView';
import { SettingsView } from './SettingsView';
import { WeeklySummaryCard } from './WeeklySummaryCard';
import { settingsText } from './settings-strings';
import { backupText } from './backup-strings';
import type { BackupEnv } from './backup-env';

export interface AdultAreaProps {
  storage: StorageHandle;
  section: Section;
  /** Subject chosen in the address (diplomas and resources). Defaults to the first. */
  subject?: string;
  /** The registry of subjects; tests inject more than one. */
  subjects?: readonly Subject[];
  now?: () => Date;
  /** Injected in tests to fix the question. */
  random?: () => number;
  /** Browser features of the backup section, replaced in tests. */
  backupEnv?: BackupEnv;
  /** Where the child's sound choice lives (injected in tests). */
  soundStorage?: Pick<Storage, 'getItem' | 'setItem'>;
}

/**
 * The family panel (RF09, RF10). It is a full-screen layer over the child's screen, with the sober adult
 * look. Whether the gate was passed lives only here: leaving the panel or reloading asks again.
 */
export default function AdultArea({ storage, section, subject, subjects = SUBJECTS, now, random, backupEnv, soundStorage }: AdultAreaProps) {
  const [unlocked, setUnlocked] = useState(false);
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-mist text-ink" data-testid="family-area">
      <main className="mx-auto grid max-w-5xl gap-5 px-5 py-6" data-testid="family-main">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="m-0 text-prompt font-semibold">{family.title}</h1>
          {unlocked && (
            <MagicButton variant="secondary" className="min-h-11 px-5 text-base" onClick={leaveFamily} data-testid="family-back">
              {family.back}
            </MagicButton>
          )}
        </header>
        {!unlocked ? (
          <AdultGate onPassed={() => setUnlocked(true)} onBack={leaveFamily} random={random} />
        ) : (
          <Unlocked storage={storage} section={section} subject={subject} subjects={subjects} now={now} backupEnv={backupEnv} soundStorage={soundStorage} />
        )}
      </main>
    </div>
  );
}

function Unlocked({ storage, section, subject, subjects, now, backupEnv, soundStorage }: { storage: StorageHandle; section: Section; subject?: string; subjects: readonly Subject[]; now?: () => Date; backupEnv?: BackupEnv; soundStorage?: Pick<Storage, 'getItem' | 'setItem'> }) {
  const current = subjects.find((s) => s.id === subject) ?? subjects[0];
  const [data, setData] = useState<PanelData | null>(null);
  const [challenges, setChallenges] = useState<ChallengesData>(EMPTY_DATA);
  const [failed, setFailed] = useState(false);
  const alive = useRef(true);

  const reloadChallenges = useCallback(async () => {
    const loaded = await loadChallengesData(storage);
    if (alive.current) setChallenges(loaded);
  }, [storage]);

  useEffect(() => {
    alive.current = true;
    loadPanelData(storage).then(
      (loaded) => alive.current && setData(loaded),
      () => alive.current && setFailed(true),
    );
    reloadChallenges().catch(() => alive.current && setFailed(true));
    return () => {
      alive.current = false;
    };
  }, [storage, reloadChallenges]);

  return (
    <>
      <nav aria-label={family.nav} className="flex flex-wrap gap-2">
        {(['progreso', 'calendario', 'estrellas', 'retos', 'mensajes', 'diplomas', 'recursos', 'copia', 'ajustes'] as const).map((s) => (
          <a
            key={s}
            href={familyHref(s)}
            aria-current={section === s ? 'page' : undefined}
            data-testid={`tab-${s}`}
            className={
              'inline-flex min-h-11 min-w-11 items-center rounded-control border-2 border-ink-soft px-5 font-semibold no-underline ' +
              (section === s ? 'bg-ink text-snow' : 'bg-snow text-ink')
            }
          >
            {s === 'progreso'
              ? family.progress
              : s === 'calendario'
                ? family.calendar
                : s === 'estrellas'
                  ? starsPanel.title
                  : s === 'retos'
                    ? adult.challengesTitle
                    : s === 'mensajes'
                      ? adult.messagesTitle
                      : s === 'diplomas'
                        ? diplomasPanel.titleDiplomas
                        : s === 'copia'
                          ? backupText.title
                          : s === 'ajustes'
                            ? settingsText.title
                          : diplomasPanel.titleResources}
          </a>
        ))}
      </nav>
      {data && <WeeklySummaryCard data={data} now={now} />}
      {!storage.persistent && <Notice tone="caution">{family.notPersistent}</Notice>}
      <Panel variant="adult" className="grid gap-4" data-testid="family-content">
        {section === 'ajustes' ? (
          // The settings need no practice data: they open even while it loads or if it cannot be read.
          <>
            <h2 className="m-0 text-prompt font-semibold">{settingsText.title}</h2>
            <SettingsView soundStorage={soundStorage as Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined} />
          </>
        ) : failed ? (
          <p role="alert" className="m-0 text-body">{family.loadFailed}</p>
        ) : !data ? (
          <p role="status" className="m-0 text-body">{family.loading}</p>
        ) : section === 'progreso' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{family.progress}</h2>
            <ProgressView view={progressView(data.state)} hasPractice={data.attempts.length > 0} support={supportReport(data.attempts)} />
          </>
        ) : section === 'calendario' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{family.calendar}</h2>
            <CalendarView data={data} now={now} />
          </>
        ) : section === 'retos' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{adult.challengesTitle}</h2>
            <ChallengesView storage={storage} data={challenges} now={now} reload={reloadChallenges} />
          </>
        ) : section === 'mensajes' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{adult.messagesTitle}</h2>
            <MessagesView storage={storage} data={challenges} now={now} reload={reloadChallenges} />
          </>
        ) : section === 'estrellas' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{starsPanel.title}</h2>
            <StarsView data={data} />
          </>
        ) : section === 'copia' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{backupText.title}</h2>
            <BackupView storage={storage} hasPractice={data.attempts.length > 0} now={now} env={backupEnv} />
          </>
        ) : !current ? (
          <p className="m-0 text-body">{diplomasPanel.noSubjects}</p>
        ) : section === 'diplomas' ? (
          <>
            <h2 className="m-0 text-prompt font-semibold">{diplomasPanel.titleDiplomas}</h2>
            <DiplomasView data={data} subjects={subjects} subject={current} now={now} />
          </>
        ) : (
          <>
            <h2 className="m-0 text-prompt font-semibold">{diplomasPanel.titleResources}</h2>
            <ResourcesView subjects={subjects} subject={current} />
          </>
        )}
      </Panel>
    </>
  );
}
