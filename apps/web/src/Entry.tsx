import { LOCAL_LEARNER_ID } from "@nubo/exercise-engine";
import { Panel } from "@nubo/ui";
import { Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ActivityScreen,
  type ActivityScreenProps,
} from "./activity/ActivityScreen";
import { AssessmentScreen } from "./activity/AssessmentScreen";
import { Shell } from "./activity/Shell";
import { useRoute, type Route } from "./family/route";
import { SettingsProvider, useSettings } from "./settings/SettingsProvider";
import { worldConfigOf } from "./settings/settings";
import FeatureClosed from "./settings/FeatureClosed";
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
  /** How the circus corner opens (RF17). Injected in tests; otherwise it comes from the family settings (RF11), whose defaults open it every day once the day's activity is done. */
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
    <SettingsProvider storage={state.storage}>
      <Layers
        storage={state.storage}
        route={route}
        covered={covered}
        now={now}
        worldAccess={worldAccess}
        worldUsage={worldUsage}
        audio={screenProps.audio}
        soundStorage={screenProps.soundStorage}
      >
        {screen}
      </Layers>
    </SettingsProvider>
  );
}

interface LayersProps {
  storage: StorageHandle;
  route: Route;
  covered: boolean;
  now?: () => Date;
  worldAccess?: WorldAccessConfig;
  worldUsage?: WorldUsageStore;
  audio?: ActivityScreenProps['audio'];
  soundStorage?: ActivityScreenProps['soundStorage'];
  children: ReactNode;
}

/** The child's screen and the layers over it. A function the family closed (RF11) shows a gentle message instead of its screen. */
function Layers({ storage, route, covered, now, worldAccess, worldUsage, audio, soundStorage, children }: LayersProps) {
  const { settings, ready } = useSettings();
  // An injected rule (tests) wins; otherwise the circus opens by what the family decided.
  const derived = useMemo(() => worldConfigOf(settings), [settings]);
  const config = worldAccess ?? derived;
  return (
    <WardrobeProvider storage={storage}>
      <ChallengesProvider storage={storage} now={now}>
        <DiplomasProvider storage={storage}>
          <WorldProvider storage={storage} now={now} config={config} usage={worldUsage}>
            <div className="contents" inert={covered} aria-hidden={covered || undefined}>
              {children}
            </div>
            {route.kind === 'family' && (
              <Suspense fallback={null}>
                <AdultArea storage={storage} section={route.section} subject={route.subject} now={now} soundStorage={soundStorage} />
              </Suspense>
            )}
            {route.kind === 'wardrobe' &&
              ready &&
              (settings.features.wardrobe ? (
                <Suspense fallback={null}>
                  <Camerino />
                </Suspense>
              ) : (
                <FeatureClosed feature="wardrobe" />
              ))}
            {route.kind === 'world' &&
              ready &&
              (settings.world.enabled ? (
                <Suspense fallback={null}>
                  <World audio={audio} soundStorage={soundStorage} />
                </Suspense>
              ) : (
                <FeatureClosed feature="world" />
              ))}
            {route.kind === 'diplomas' &&
              ready &&
              (settings.features.diplomas ? (
                <Suspense fallback={null}>
                  <DiplomasGallery />
                </Suspense>
              ) : (
                <FeatureClosed feature="diplomas" />
              ))}
          </WorldProvider>
        </DiplomasProvider>
      </ChallengesProvider>
    </WardrobeProvider>
  );
}
