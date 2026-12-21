import { LOCAL_LEARNER_ID } from "@nubo/exercise-engine";
import { Panel } from "@nubo/ui";
import { Suspense, lazy, useEffect, useState } from "react";
import {
  ActivityScreen,
  type ActivityScreenProps,
} from "./activity/ActivityScreen";
import { AssessmentScreen } from "./activity/AssessmentScreen";
import { Shell } from "./activity/Shell";
import { useRoute } from "./family/route";
import { ChallengesProvider } from "./challenges/ChallengesProvider";
import { DiplomasProvider } from "./diplomas/DiplomasProvider";
import { WardrobeProvider } from "./wardrobe/WardrobeProvider";
import { createStorage, type StorageHandle } from "./storage";
import { WorldProvider } from "./world/WorldProvider";
import type { WorldUsageStore } from "./world/usage-store";
import type { WorldAccessConfig } from "@nubo/world-engine";
import { strings } from "./strings";

// The adult panel is loaded only when its address is opened, so the child's first load stays small.
const AdultArea = lazy(() => import("./family/AdultArea"));
// So is the dressing room (RF15), a screen of the child's reached from the welcome and finish screens.
const Camerino = lazy(() => import("./wardrobe/Camerino"));
// And the circus corner (RF17), a reward space opened only after the day's activity.
const World = lazy(() => import("./world/World"));
// And «Mis diplomas» (RF16), the child's gallery, reached from the same two screens.
const DiplomasGallery = lazy(() => import("./diplomas/DiplomasGallery"));

export type EntryMode = "assessment" | "practice";

/**
 * What the welcome offers (RF04, design D6). Whoever already has practice attempts or a saved
 * practice activity goes straight to practice; so does whoever finished the assessment. Everyone
 * else, including someone who left the assessment halfway, gets the assessment. Reads only.
 */
export async function chooseEntry(storage: StorageHandle): Promise<EntryMode> {
  const attempts = await storage.repository.loadAttempts(LOCAL_LEARNER_ID);
  if (attempts.length > 0) return "practice";
  if (await storage.repository.loadActive()) return "practice";
  // Storage without an assessment repository (some tests) has nothing to offer.
  if (!storage.assessment) return "practice";
  const assessment = await storage.assessment.loadActive();
  return assessment?.status === "completed" ? "practice" : "assessment";
}

export type EntryProps = Omit<ActivityScreenProps, "storage"> & {
  storage?: StorageHandle;
  /** The device's clock, injected in tests: the day a message or a challenge is judged on. */
  now?: () => Date;
  /** How the circus corner opens (RF17). Defaults to every day once the day's activity is done; the family settings will supply it (RF11). */
  worldAccess?: WorldAccessConfig;
  /** Where the time used in the circus corner today is kept (injected in tests). */
  worldUsage?: WorldUsageStore;
};

export function Entry(props: EntryProps) {
  const {
    storage: injected,
    now,
    worldAccess,
    worldUsage,
    ...screenProps
  } = props;
  const [state, setState] = useState<{
    storage: StorageHandle;
    mode: EntryMode;
  } | null>(null);
  const route = useRoute();
  // Another screen covers the child's one: whatever is running pauses and the screen below is inert.
  const covered = route.kind !== "child";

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

  const screen =
    state.mode === "assessment" ? (
      <AssessmentScreen
        {...screenProps}
        storage={state.storage}
        suspended={covered}
        onFinished={() => {
          void chooseEntry(state.storage).then((mode) =>
            setState({ storage: state.storage, mode }),
          );
        }}
      />
    ) : (
      <ActivityScreen
        {...screenProps}
        storage={state.storage}
        suspended={covered}
      />
    );

  // The child's screen stays mounted under the panel or the dressing room (so nothing in progress is
  // lost) but cannot be reached while one is open: the layer covers it and it is inert (RF01).
  return (
    <WardrobeProvider storage={state.storage}>
      <ChallengesProvider storage={state.storage} now={now}>
        <DiplomasProvider storage={state.storage}>
          <WorldProvider
            storage={state.storage}
            now={now}
            config={worldAccess}
            usage={worldUsage}
          >
            <div
              className="contents"
              inert={covered}
              aria-hidden={covered || undefined}
            >
              {screen}
            </div>
            {route.kind === "family" && (
              <Suspense fallback={null}>
                <AdultArea
                  storage={state.storage}
                  section={route.section}
                  subject={route.subject}
                  now={now}
                />
              </Suspense>
            )}
            {route.kind === "wardrobe" && (
              <Suspense fallback={null}>
                <Camerino />
              </Suspense>
            )}
            {route.kind === "world" && (
              <Suspense fallback={null}>
                <World
                  audio={screenProps.audio}
                  soundStorage={screenProps.soundStorage}
                />
              </Suspense>
            )}
            {route.kind === "diplomas" && (
              <Suspense fallback={null}>
                <DiplomasGallery />
              </Suspense>
            )}
          </WorldProvider>
        </DiplomasProvider>
      </ChallengesProvider>
    </WardrobeProvider>
  );
}
