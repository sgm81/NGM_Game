import { LOCAL_LEARNER_ID } from '@nubo/exercise-engine';
import { Panel } from '@nubo/ui';
import { useEffect, useState } from 'react';
import { ActivityScreen, type ActivityScreenProps } from './activity/ActivityScreen';
import { AssessmentScreen } from './activity/AssessmentScreen';
import { Shell } from './activity/Shell';
import { createStorage, type StorageHandle } from './storage';
import { strings } from './strings';

export type EntryMode = 'assessment' | 'practice';

/**
 * What the welcome offers (RF04, design D6). Whoever already has practice attempts or a saved
 * practice activity goes straight to practice; so does whoever finished the assessment. Everyone
 * else, including someone who left the assessment halfway, gets the assessment. Reads only.
 */
export async function chooseEntry(storage: StorageHandle): Promise<EntryMode> {
  const attempts = await storage.repository.loadAttempts(LOCAL_LEARNER_ID);
  if (attempts.length > 0) return 'practice';
  if (await storage.repository.loadActive()) return 'practice';
  // Storage without an assessment repository (some tests) has nothing to offer.
  if (!storage.assessment) return 'practice';
  const assessment = await storage.assessment.loadActive();
  return assessment?.status === 'completed' ? 'practice' : 'assessment';
}

export type EntryProps = Omit<ActivityScreenProps, 'storage'> & { storage?: StorageHandle };

export function Entry(props: EntryProps) {
  const { storage: injected, ...screenProps } = props;
  const [state, setState] = useState<{ storage: StorageHandle; mode: EntryMode } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const storage = injected ?? (await createStorage());
      const mode = await chooseEntry(storage);
      if (!cancelled) setState({ storage, mode });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!state) {
    return (
      <Shell state="booting" mascot="wait" ballerina="idle">
        <Panel>
          <p role="status" className="m-0 text-body">
            {strings.loadingApp}
          </p>
        </Panel>
      </Shell>
    );
  }

  if (state.mode === 'assessment') {
    return (
      <AssessmentScreen
        {...screenProps}
        storage={state.storage}
        onFinished={() => {
          void chooseEntry(state.storage).then((mode) => setState({ storage: state.storage, mode }));
        }}
      />
    );
  }
  return <ActivityScreen {...screenProps} storage={state.storage} />;
}
