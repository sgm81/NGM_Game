import { worldPhrase, type EffectName, type WorldPhraseName } from '@nubo/audio-engine';
import {
  Ballerina,
  MagicButton,
  Mascot,
  Panel,
  PropArt,
  SkyBackground,
  SoundToggle,
  Sparkles,
  StarPath,
  WORLD_PROP_IDS,
  type BallerinaState,
  type MascotState,
  type WorldPropId,
} from '@nubo/ui';
import { addUsage, visitLengthMs, visitState, type DayKey, type WorldClosedReason } from '@nubo/world-engine';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createBrowserAudio, type AudioRuntime } from '../audio/browser-audio';
import { SOUND_EVENT, loadSoundPreference, saveSoundPreference } from '../audio/sound-preference';
import { leaveFamily } from '../family/route';
import { strings } from '../strings';
import { world } from './strings';
import { useWorld } from './WorldProvider';
import './world.css';

interface Visit {
  startedAt: number;
  lengthMs: number;
  day: DayKey;
}
type Entry = { kind: 'visit'; visit: Visit } | { kind: 'closed'; reason: WorldClosedReason };

/** The four poses a touch gives the ballerina, in turn (states she already has in the activity). */
const POSES: ReadonlyArray<{ state: BallerinaState; phrase: WorldPhraseName }> = [
  { state: 'pirouette', phrase: 'spin' },
  { state: 'celebrate', phrase: 'arms-up' },
  { state: 'greet', phrase: 'wave' },
  { state: 'encourage', phrase: 'curtsy' },
];
const PROPS: Record<WorldPropId, { effect: EffectName; phrase: WorldPhraseName; motion: string }> = {
  drum: { effect: 'drum', phrase: 'drum', motion: 'world-bounce' },
  bell: { effect: 'bell', phrase: 'bell', motion: 'world-sway' },
  balloons: { effect: 'pop', phrase: 'balloons', motion: 'world-rise' },
};
/** How long a pose or Nubo's joy lasts before going back to rest. */
const REACTION_MS = 1600;

export interface WorldProps {
  /** Injected in tests. Defaults to the device voice and Web Audio effects. */
  audio?: AudioRuntime;
  /** Where the sound preference lives. Defaults to localStorage. */
  soundStorage?: Pick<Storage, 'getItem' | 'setItem'>;
}

/**
 * The circus corner (RF17): a calm place to play for a short while after practising. Touch the
 * ballerina, Nubo and three props; everything answers with a movement and a sound, nothing is
 * scored, bought or linked. The visit has an end (a goodbye) that cannot be extended.
 */
export default function World({ audio: injected, soundStorage }: WorldProps) {
  const { ready, evaluate, usage, now } = useWorld();
  const [audio] = useState<AudioRuntime>(() => injected ?? createBrowserAudio());
  const narrator = audio.narrator;
  const [soundOn, setSoundOn] = useState(() => loadSoundPreference(soundStorage));
  const [entry, setEntry] = useState<Entry | null>(null);
  const [, setTick] = useState(0);

  useEffect(() => narrator.setEnabled(soundOn), [narrator, soundOn]);
  useEffect(() => {
    const sync = () => setSoundOn(loadSoundPreference(soundStorage));
    window.addEventListener(SOUND_EVENT, sync);
    return () => window.removeEventListener(SOUND_EVENT, sync);
  }, [soundStorage]);

  // Decide once whether to open or to explain, with the clock and the usage of this very moment.
  useEffect(() => {
    if (!ready || entry) return;
    const result = evaluate();
    setEntry(
      result.access.open
        ? { kind: 'visit', visit: { startedAt: now().getTime(), lengthMs: visitLengthMs(result.usedMs), day: result.today } }
        : { kind: 'closed', reason: result.access.reason },
    );
  }, [ready, entry, evaluate, now]);

  const visit = entry?.kind === 'visit' ? entry.visit : null;
  const state = visit ? visitState(visit.startedAt, visit.lengthMs, now().getTime()) : null;
  const phase = state?.phase ?? null;
  const over = phase === 'over';
  const playable = phase === 'playing' || phase === 'winding-down';

  // One tick a second re-reads the clock; the visit's end never depends on the screen being drawn.
  useEffect(() => {
    if (!visit || over) return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [visit, over]);

  // The time spent is charged to the day once, however the visit ends (the back button, the natural end,
  // another address or closing the page): only what has not been charged yet is added each time.
  const charged = useRef(0);
  const charge = useCallback(() => {
    if (!visit) return;
    const spent = Math.min(visit.lengthMs, Math.max(0, now().getTime() - visit.startedAt));
    const delta = spent - charged.current;
    if (delta <= 0) return;
    charged.current = spent;
    usage.save(addUsage(usage.load(), visit.day, delta, visit.lengthMs));
  }, [visit, now, usage]);
  const chargeRef = useRef(charge);
  chargeRef.current = charge;
  useEffect(() => {
    const onHide = () => chargeRef.current();
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      chargeRef.current();
      narrator.stopped();
    };
  }, [narrator]);

  const say = useCallback(
    (name: WorldPhraseName, effect?: EffectName) => {
      narrator.unlock();
      narrator.stopped();
      if (effect) narrator.play(effect);
      narrator.say(worldPhrase(name));
    },
    [narrator],
  );

  // What is said by itself: the welcome, the warning, the goodbye and, closed, the reason.
  const welcomed = useRef(false);
  useEffect(() => {
    if (!visit || welcomed.current) return;
    welcomed.current = true;
    narrator.say(worldPhrase('welcome'));
  }, [visit, narrator]);
  useEffect(() => {
    if (entry?.kind === 'closed') narrator.say(worldPhrase(entry.reason));
  }, [entry, narrator]);
  const winding = phase === 'winding-down';
  useEffect(() => {
    if (winding) narrator.say(worldPhrase('winding-down'));
  }, [winding, narrator]);
  useEffect(() => {
    if (!over) return;
    charge();
    narrator.stopped();
    narrator.say(worldPhrase('goodbye'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  // Touches.
  const [pose, setPose] = useState<BallerinaState>('idle');
  const [poseTaps, setPoseTaps] = useState(0);
  const [nuboTaps, setNuboTaps] = useState(0);
  const [nuboJoy, setNuboJoy] = useState(false);
  const [propTaps, setPropTaps] = useState<Record<WorldPropId, number>>({ drum: 0, bell: 0, balloons: 0 });
  const poseIndex = useRef(0);
  const timers = useRef<{ pose?: number; nubo?: number }>({});
  useEffect(
    () => () => {
      window.clearTimeout(timers.current.pose);
      window.clearTimeout(timers.current.nubo);
    },
    [],
  );

  const dance = () => {
    if (!playable) return;
    const next = POSES[poseIndex.current++ % POSES.length]!;
    setPose(next.state);
    setPoseTaps((n) => n + 1);
    say(next.phrase);
    window.clearTimeout(timers.current.pose);
    timers.current.pose = window.setTimeout(() => setPose('idle'), REACTION_MS);
  };
  const floatNubo = () => {
    if (!playable) return;
    setNuboTaps((n) => n + 1);
    setNuboJoy(true);
    say('cloud');
    window.clearTimeout(timers.current.nubo);
    timers.current.nubo = window.setTimeout(() => setNuboJoy(false), REACTION_MS);
  };
  const tapProp = (id: WorldPropId) => {
    if (!playable) return;
    setPropTaps((all) => ({ ...all, [id]: all[id] + 1 }));
    say(PROPS[id].phrase, PROPS[id].effect);
  };

  const leave = () => {
    charge();
    narrator.stopped();
    leaveFamily();
  };
  const changeSound = (enabled: boolean) => {
    setSoundOn(enabled);
    saveSoundPreference(enabled, soundStorage);
    if (enabled) narrator.unlock();
  };

  const closed = entry?.kind === 'closed' ? entry.reason : null;
  const dancer: BallerinaState = over ? 'encourage' : closed ? 'rest' : pose;
  const cloud: MascotState = over || winding || closed ? 'rest' : nuboJoy ? 'celebrate' : 'wait';
  const screenState = !entry ? 'loading' : closed ? 'closed' : (phase ?? 'loading');

  return (
    <div className="world-layer" data-testid="world-area">
      <SkyBackground />
      <main className="world-screen" data-testid="world" data-state={screenState}>
        <header>
          <Panel className="flex flex-wrap items-center gap-4 px-6 py-3">
            <h1 className="m-0 text-prompt font-semibold">{world.title}</h1>
            {state && visit && (
              <div className="world-time">
                <StarPath className="w-full" elapsedMs={state.elapsedMs} totalMs={visit.lengthMs} label={world.timeLabel} data-testid="world-time" />
              </div>
            )}
            <SoundToggle
              className="ml-auto"
              enabled={soundOn}
              labels={{ on: strings.soundOn, off: strings.soundOff }}
              onChange={changeSound}
              data-testid="world-sound-toggle"
            />
            {playable && (
              <MagicButton variant="secondary" data-testid="world-back" aria-label={world.backLabel} onClick={leave}>
                {world.back}
              </MagicButton>
            )}
          </Panel>
        </header>

        <div data-testid="world-message-row" className="grid content-start">
          {!entry && (
            <Panel role="status" data-testid="world-loading" className="py-3">
              <p className="m-0 text-body">{world.loading}</p>
            </Panel>
          )}
          {winding && (
            <Panel role="status" data-testid="world-winding" className="nubo-fade-in py-3">
              <p className="m-0 text-prompt font-semibold">{world.windingDown}</p>
            </Panel>
          )}
          {over && (
            <Panel role="status" data-testid="world-goodbye" className="nubo-fade-in flex flex-wrap items-center gap-4 py-3">
              <div className="grid flex-1 gap-1">
                <h2 className="m-0 text-prompt font-semibold">{world.goodbyeTitle}</h2>
                <p className="m-0 text-body text-ink-soft">{world.goodbyeText}</p>
              </div>
              <MagicButton data-testid="world-back" aria-label={world.backLabel} onClick={leave}>
                {world.back}
              </MagicButton>
            </Panel>
          )}
          {closed && (
            <Panel role="status" data-testid="world-closed" data-reason={closed} className="flex flex-wrap items-center gap-4 py-3">
              <p className="m-0 flex-1 text-prompt font-semibold">{world.closed[closed]}</p>
              <MagicButton data-testid="world-back" aria-label={world.backLabel} onClick={leave}>
                {world.back}
              </MagicButton>
            </Panel>
          )}
        </div>

        <div className="world-stage" data-testid="world-stage">
          <div className="world-side">
            {entry &&
              (playable ? (
                <button type="button" className="world-btn world-nubo" data-testid="world-nubo" data-taps={nuboTaps} aria-label={world.nubo} onClick={floatNubo}>
                  <span key={nuboTaps} className={nuboTaps ? 'world-float' : undefined} style={{ display: 'block', width: '100%', height: '100%' }}>
                    <Mascot state={cloud} />
                  </span>
                  {nuboTaps > 0 && <span key={`halo${nuboTaps}`} className="world-halo" aria-hidden="true" />}
                  {nuboTaps > 0 && <Sparkles key={`sp${nuboTaps}`} />}
                </button>
              ) : (
                <div className="world-btn world-nubo world-still" data-testid="world-nubo-still">
                  <Mascot state={cloud} />
                </div>
              ))}
          </div>

          {entry &&
            (playable ? (
              <button type="button" className="world-btn world-dancer" data-testid="world-ballerina" data-pose={pose} data-taps={poseTaps} aria-label={world.ballerina} onClick={dance}>
                <Ballerina state={dancer} />
                {poseTaps > 0 && pose !== 'idle' && <span key={`halo${poseTaps}`} className="world-halo" aria-hidden="true" />}
              </button>
            ) : (
              <div className="world-btn world-dancer world-still" data-testid="world-ballerina-still">
                <Ballerina state={dancer} />
              </div>
            ))}
          {!entry && <div />}

          <div className="world-side" data-testid="world-props">
            {playable &&
              WORLD_PROP_IDS.map((id) => (
                <button key={id} type="button" className="world-btn world-prop" data-testid={`world-prop-${id}`} data-taps={propTaps[id]} aria-label={world.prop[id]} onClick={() => tapProp(id)}>
                  <span key={propTaps[id]} className={propTaps[id] ? PROPS[id].motion : undefined}>
                    <PropArt id={id} />
                  </span>
                  {propTaps[id] > 0 && <span key={`halo${propTaps[id]}`} className="world-halo" aria-hidden="true" />}
                </button>
              ))}
          </div>
        </div>
      </main>
    </div>
  );
}
