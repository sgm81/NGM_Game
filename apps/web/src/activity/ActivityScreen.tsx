import { ACTIVITY_DURATION_MS } from '@nubo/exercise-engine';
import {
  CloudQuestionIcon,
  CheckIcon,
  EyeIcon,
  MagicButton,
  Mascot,
  Notice,
  Panel,
  SkyBackground,
  SoundToggle,
  SpeakerButton,
  Sparkles,
  StarPath,
  type BallerinaState,
  type MascotState,
  type OptionCardState,
} from '@nubo/ui';
import { seriesWord } from '@nubo/exercise-generators';
import { ExerciseScene } from '@nubo/exercise-renderers';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createBrowserAudio, type AudioRuntime } from '../audio/browser-audio';
import { saveSoundPreference } from '../audio/sound-preference';
import { useSoundOn } from '../audio/useSoundOn';
import { useNarration } from '../audio/useNarration';
import { strings } from '../strings';
import { formatClock, stateName } from './format';
import { ForYou } from '../challenges/ForYou';
import { useChallenges } from '../challenges/ChallengesProvider';
import { FamilyLink } from '../family/FamilyLink';
import { FinishStars } from '../wardrobe/FinishStars';
import { DiplomasLink } from '../diplomas/DiplomasLink';
import { NewDiplomas } from '../diplomas/NewDiplomas';
import { WardrobeLink } from '../wardrobe/WardrobeLink';
import { WorldLink } from '../world/WorldLink';
import { Shell } from './Shell';
import { ConfirmButton, answerControls, sceneLabels, withSelection } from './answering';
import { useActivity, type UseActivityOptions } from './useActivity';

export interface ActivityScreenProps extends UseActivityOptions {
  /** Injected in tests. Defaults to the device voice and Web Audio effects. */
  audio?: AudioRuntime;
  /** Where the sound preference lives. Defaults to localStorage. */
  soundStorage?: Pick<Storage, 'getItem' | 'setItem'>;
}

export function ActivityScreen(props: ActivityScreenProps = {}) {
  const { audio: injectedAudio, soundStorage, ...activityOptions } = props;
  const { ready, snapshot, remainingMs, unsaved, persistent, send, startNew } = useActivity(activityOptions);
  const [audio] = useState<AudioRuntime>(() => injectedAudio ?? createBrowserAudio());
  const [soundOn, setSoundOn] = useSoundOn(soundStorage);
  const voiceAvailable = useSyncExternalStore(
    audio.speaker.subscribe,
    () => audio.speaker.available,
    () => false,
  );
  useNarration(snapshot, audio.narrator, soundOn);
  const { acknowledge } = useChallenges();
  const changeSound = (enabled: boolean) => {
    setSoundOn(enabled);
    saveSoundPreference(enabled, soundStorage);
    if (enabled) audio.narrator.unlock();
  };
  const soundToggle = (
    <SoundToggle enabled={soundOn} labels={{ on: strings.soundOn, off: strings.soundOff }} onChange={changeSound} data-testid="sound-toggle" />
  );

  // The voice of a new diploma is for an activity that ran in this visit, not for a finished one restored on a reload.
  const ranHere = useRef(false);
  const running = Boolean(snapshot?.matches('running'));
  useEffect(() => {
    if (running) ranHere.current = true;
  }, [running]);

  if (!ready || !snapshot) {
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

  const context = snapshot.context;
  const done = snapshot.status === 'done';
  const exercise = context.currentExercise;
  const elapsedMs = ACTIVITY_DURATION_MS - remainingMs;
  const inRunning = snapshot.matches('running');
  const feedback = snapshot.matches({ running: 'feedback' });
  const canAnswer = snapshot.matches({ running: 'presenting' });
  // A brief stimulus is covered once its time runs out; «Volver a ver» shows it again (help, RF22).
  const covered = snapshot.matches({ running: { presenting: 'covered' } });
  const showTime = inRunning || snapshot.matches('paused') || snapshot.matches('hidden');

  const result = context.lastAnswer?.result;
  let mascot: MascotState = 'wait';
  if (snapshot.matches('idle')) mascot = 'greet';
  else if (snapshot.matches('paused') || snapshot.matches('hidden')) mascot = 'rest';
  else if (done) mascot = 'celebrate';
  else if (snapshot.matches('loadError')) mascot = 'encourage';
  else if (feedback && result) mascot = result === 'correct' ? 'celebrate' : 'encourage';

  // The ballerina follows the same story as the mascot (D3): she greets, dances while the child
  // works, twirls on a hit, curtsies on a miss, sits when paused and celebrates at the end.
  let ballerina: BallerinaState = 'idle';
  if (snapshot.matches('idle')) ballerina = 'greet';
  else if (snapshot.matches('paused') || snapshot.matches('hidden')) ballerina = 'rest';
  else if (done) ballerina = 'celebrate';
  else if (feedback && result) ballerina = result === 'correct' ? 'pirouette' : 'encourage';

  const solutionOption = exercise?.options.find((o) => o.id === exercise.solutionOptionId);
  // A series says the figure or the colour that changes («la estrella», «el celeste»), as the voice does.
  const params = exercise?.params;
  const seriesAnswer =
    params?.template === 'series' && exercise
      ? seriesWord(params.choices[Number(exercise.solutionOptionId.slice(1))]!, params.attribute)
      : null;
  // Reading: a letter is «la eme»; a word or a syllable is said bare («Era sopa», «Era to»).
  const readingFeminine: boolean | null | undefined =
    params?.template === 'letters' ? true : params?.template === 'sounds' ? null : undefined;
  const solutionLabel = seriesAnswer
    ? seriesAnswer.text
    : solutionOption?.kind === 'group'
      ? strings.groupName[solutionOption.id === 'left' ? 'left' : 'right']
      : (solutionOption?.label ?? '');

  return (
    <Shell
      state={done ? 'completed' : stateName(snapshot.value)}
      mascot={mascot}
      ballerina={ballerina}
      header={
        showTime && (
          <>
            <StarPath
              className="flex-1"
              elapsedMs={elapsedMs}
              totalMs={ACTIVITY_DURATION_MS}
              label={strings.timeLabel}
            />
            <span data-testid="remaining" className="sr-only">
              {strings.remaining} {formatClock(remainingMs)}
            </span>
          </>
        )
      }
    >
      {unsaved && (
        <Notice tone="caution" data-testid="unsaved">
          {strings.unsaved}
        </Notice>
      )}
      {!persistent && <Notice tone="caution">{strings.notPersistent}</Notice>}

      {snapshot.matches('idle') && <ForYou mode="welcome" narrator={audio.narrator} canSpeak={soundOn && voiceAvailable} />}

      {snapshot.matches('idle') && (
        <Panel className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.welcomeTitle}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.welcomeText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <MagicButton
              data-testid="start"
              onClick={() => {
                // A message being read must not delay the first question.
                audio.narrator.stopped();
                audio.narrator.unlock();
                acknowledge();
                send({ type: 'START' });
              }}
            >
              {strings.start}
            </MagicButton>
            {soundToggle}
            <WardrobeLink />
            <DiplomasLink />
            <WorldLink narrator={audio.narrator} />
          </div>
          <FamilyLink />
        </Panel>
      )}

      {snapshot.matches('loading') && (
        <Panel>
          <p role="status" className="m-0 text-body">
            {strings.loadingExercise}
          </p>
        </Panel>
      )}

      {snapshot.matches('loadError') && (
        <Panel className="grid justify-items-start gap-4">
          <p role="alert" className="m-0 text-body">
            {strings.loadFailed}
          </p>
          <MagicButton onClick={() => send({ type: 'RETRY' })}>{strings.retry}</MagicButton>
        </Panel>
      )}

      {inRunning && exercise && (
        <section aria-live="polite" className="grid gap-4 lg:gap-4">
          <Panel className="flex items-center gap-5 py-2">
            {soundOn && voiceAvailable && (
              <SpeakerButton
                label={strings.listenAgain}
                data-testid="speaker"
                inactive={!canAnswer}
                onClick={() => audio.narrator.replay(exercise)}
              />
            )}
            <h2 data-testid="prompt" data-exercise-id={exercise.id} data-template={exercise.params.template} className="m-0 text-prompt leading-tight font-semibold">
              {exercise.prompt}
            </h2>
          </Panel>
          <ExerciseScene
            exercise={exercise}
            disabled={!canAnswer}
            stimulusVisible={!covered}
            labels={sceneLabels}
            {...answerControls(context, send)}
            optionView={(optionId) => {
              const chosen = context.lastAnswer?.optionId === optionId;
              const isSolution = exercise.solutionOptionId === optionId;
              let state: OptionCardState = 'idle';
              if (feedback && chosen && isSolution) state = 'chosen-correct';
              else if (feedback && chosen) state = 'chosen-wrong';
              else if (feedback && isSolution) state = 'solution';
              const statusLabel =
                state === 'chosen-correct'
                  ? strings.optionCorrect
                  : state === 'chosen-wrong'
                    ? strings.optionWrong
                    : state === 'solution'
                      ? strings.optionSolution
                      : undefined;
              return { state: withSelection(state, canAnswer ? context.selection : null, optionId), statusLabel };
            }}
          />
          <div className="flex min-h-[5.75rem] items-center gap-5">
            {feedback && context.lastAnswer && (
              <Panel
                role="status"
                data-testid="feedback"
                className="nubo-fade-in flex flex-1 items-center gap-3 py-3 text-prompt leading-tight font-semibold"
              >
                {result === 'correct' ? (
                  <>
                    <CheckIcon className="size-10 shrink-0" />
                    <span>
                      <span className="sr-only">✓ </span>
                      {strings.correct}
                    </span>
                  </>
                ) : (
                  <>
                    <CloudQuestionIcon className="size-10 shrink-0" />
                    <span data-testid="feedback-text">
                      <span className="block">{strings.incorrectParts(solutionLabel, readingFeminine !== undefined ? readingFeminine : seriesAnswer?.feminine)[0]}</span>{' '}
                      <span className="block text-body font-medium">{strings.incorrectParts(solutionLabel, readingFeminine !== undefined ? readingFeminine : seriesAnswer?.feminine)[1]}</span>
                    </span>
                  </>
                )}
              </Panel>
            )}
            {covered && (
              <MagicButton variant="secondary" data-testid="replay-stimulus" onClick={() => send({ type: 'SHOW_AGAIN' })}>
                <EyeIcon className="size-9" />
                {strings.replay}
              </MagicButton>
            )}
            {canAnswer && (
              <ConfirmButton disabled={context.selection === null} onConfirm={() => send({ type: 'CONFIRM' })} />
            )}
            {(canAnswer || feedback) && (
              <MagicButton
                variant="secondary"
                className={canAnswer ? undefined : 'ml-auto'}
                data-testid="pause"
                onClick={() => send({ type: 'PAUSE' })}
              >
                {strings.pause}
              </MagicButton>
            )}
          </div>
        </section>
      )}

      {snapshot.matches('paused') && (
        <Panel className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.paused}</h2>
          {context.restored && <p className="m-0 text-body text-ink-soft">{strings.welcomeBack}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <MagicButton
              data-testid="resume"
              onClick={() => {
                audio.narrator.unlock();
                send({ type: 'RESUME' });
              }}
            >
              {strings.resume}
            </MagicButton>
            {soundToggle}
          </div>
          <FamilyLink />
        </Panel>
      )}

      {snapshot.matches('hidden') && (
        <Panel>
          <p role="status" className="m-0 text-body">
            {strings.pageHidden}
          </p>
        </Panel>
      )}

      {done && <ForYou mode="finish" narrator={audio.narrator} canSpeak={soundOn && voiceAvailable} />}

      {done && (
        <Panel data-testid="finished" className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.finished}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.finishedText}</p>
          <p className="m-0 text-body">
            {strings.answered}: <strong data-testid="answered-count">{context.attemptCount}</strong>
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <FinishStars sessionId={context.sessionId} />
            <NewDiplomas sessionId={context.sessionId} narrator={audio.narrator} announce={ranHere.current} />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <MagicButton data-testid="start-another" onClick={startNew}>
              {strings.startAnother}
            </MagicButton>
            <WardrobeLink />
            <DiplomasLink />
            <WorldLink narrator={audio.narrator} />
          </div>
        </Panel>
      )}
    </Shell>
  );
}
