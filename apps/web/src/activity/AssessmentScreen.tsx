import { ASSESSMENT } from '@nubo/adaptive-engine';
import { assessmentIntroPhrase } from '@nubo/audio-engine';
import { ExerciseScene } from '@nubo/exercise-renderers';
import {
  MagicButton,
  Notice,
  Panel,
  SoundToggle,
  SpeakerButton,
  StarPath,
  StarShape,
  type BallerinaState,
  type MascotState,
} from '@nubo/ui';
import { useState, useSyncExternalStore } from 'react';
import { createBrowserAudio, type AudioRuntime } from '../audio/browser-audio';
import { saveSoundPreference } from '../audio/sound-preference';
import { useSoundOn } from '../audio/useSoundOn';
import { useNarration } from '../audio/useNarration';
import { strings } from '../strings';
import { stateName } from './format';
import { FamilyLink } from '../family/FamilyLink';
import { Shell } from './Shell';
import { ConfirmButton, answerControls, sceneLabels, withSelection } from './answering';
import { useActivity, type UseActivityOptions } from './useActivity';

export interface AssessmentScreenProps extends Omit<UseActivityOptions, 'variant'> {
  audio?: AudioRuntime;
  soundStorage?: Pick<Storage, 'getItem' | 'setItem'>;
  /** The child pressed «Jugar» after the assessment ended: go on to practice. */
  onFinished: () => void;
}

/**
 * The initial assessment (RF04): "Vamos a conocernos". Same frame, scenes and voice as practice, but
 * its own short session and a corrector that thanks and never points at a mistake.
 */
export function AssessmentScreen(props: AssessmentScreenProps) {
  const { audio: injectedAudio, soundStorage, onFinished, ...activityOptions } = props;
  const { ready, snapshot, unsaved, persistent, send } = useActivity({ ...activityOptions, variant: 'assessment' });
  const [audio] = useState<AudioRuntime>(() => injectedAudio ?? createBrowserAudio());
  const [soundOn, setSoundOn] = useSoundOn(soundStorage);
  const voiceAvailable = useSyncExternalStore(
    audio.speaker.subscribe,
    () => audio.speaker.available,
    () => false,
  );
  useNarration(snapshot, audio.narrator, soundOn, { gentle: true });
  const changeSound = (enabled: boolean) => {
    setSoundOn(enabled);
    saveSoundPreference(enabled, soundStorage);
    if (enabled) audio.narrator.unlock();
  };
  const soundToggle = (
    <SoundToggle enabled={soundOn} labels={{ on: strings.soundOn, off: strings.soundOff }} onChange={changeSound} data-testid="sound-toggle" />
  );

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
  const inRunning = snapshot.matches('running');
  const feedback = snapshot.matches({ running: 'feedback' });
  const canAnswer = snapshot.matches({ running: 'presenting' });
  const stopped = snapshot.matches('paused') || snapshot.matches('hidden');

  // A hit and a miss look the same: nothing here reads the result of the answer.
  let mascot: MascotState = 'wait';
  let ballerina: BallerinaState = 'idle';
  if (snapshot.matches('idle')) {
    mascot = 'greet';
    ballerina = 'greet';
  } else if (stopped) {
    mascot = 'rest';
    ballerina = 'rest';
  } else if (done) {
    mascot = 'celebrate';
    ballerina = 'celebrate';
  } else if (snapshot.matches('loadError')) mascot = 'encourage';
  else if (feedback) mascot = 'greet';

  const answered = context.attemptCount;
  const speak = () => {
    audio.narrator.unlock();
    audio.narrator.say(assessmentIntroPhrase());
  };

  return (
    <Shell
      state={done ? 'assessment-completed' : `assessment-${stateName(snapshot.value)}`}
      mascot={mascot}
      ballerina={ballerina}
      header={
        (inRunning || stopped) && (
          <>
            {/* One star per question, not a clock: the assessment is not timed. */}
            <StarPath
              className="flex-1"
              elapsedMs={answered * 1000}
              totalMs={ASSESSMENT.totalQuestions * 1000}
              label={strings.timeLabel}
              data-testid="assessment-progress"
            />
            <span data-testid="assessment-position" className="sr-only">
              {strings.assessmentProgress(answered, ASSESSMENT.totalQuestions)}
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

      {snapshot.matches('idle') && (
        <Panel data-testid="assessment-welcome" className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.assessmentTitle}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.assessmentText}</p>
          <div className="flex flex-wrap items-center gap-4">
            <MagicButton
              data-testid="assessment-start"
              onClick={() => {
                audio.narrator.unlock();
                send({ type: 'START' });
              }}
            >
              {strings.assessmentStart}
            </MagicButton>
            {soundOn && voiceAvailable && (
              <SpeakerButton label={strings.assessmentListen} data-testid="assessment-speaker" onClick={speak} />
            )}
            {soundToggle}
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
            labels={sceneLabels}
            {...answerControls(context, send)}
            optionView={(optionId) => ({ state: withSelection('idle', canAnswer ? context.selection : null, optionId) })}
          />
          <div className="flex min-h-[5.75rem] items-center gap-5">
            {feedback && (
              <Panel
                role="status"
                data-testid="feedback"
                className="nubo-fade-in flex flex-1 items-center gap-3 py-3 text-prompt leading-tight font-semibold"
              >
                <StarShape className="size-10 shrink-0" />
                <span data-testid="feedback-text">
                  <span className="block">{strings.assessmentThanks}</span>{' '}
                  <span className="block text-body font-medium">{strings.assessmentNext}</span>
                </span>
              </Panel>
            )}
            {canAnswer && (
              <ConfirmButton disabled={context.selection === null} onConfirm={() => send({ type: 'CONFIRM' })} />
            )}
            {(canAnswer || feedback) && (
              <MagicButton variant="secondary" className={canAnswer ? undefined : 'ml-auto'} data-testid="pause" onClick={() => send({ type: 'PAUSE' })}>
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

      {done && (
        <Panel data-testid="assessment-finished" className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.assessmentDoneTitle}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.assessmentDoneText}</p>
          <MagicButton data-testid="assessment-continue" onClick={onFinished}>
            {strings.assessmentContinue}
          </MagicButton>
        </Panel>
      )}
    </Shell>
  );
}
