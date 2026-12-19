import { ACTIVITY_DURATION_MS } from '@nubo/exercise-engine';
import {
  CloudQuestionIcon,
  CheckIcon,
  MagicButton,
  Mascot,
  Notice,
  OptionCard,
  Panel,
  SkyBackground,
  Sparkles,
  StarPath,
  type MascotState,
  type OptionCardState,
} from '@nubo/ui';
import type { ReactNode } from 'react';
import { strings } from '../strings';
import { formatClock, stateName } from './format';
import { useActivity, type UseActivityOptions } from './useActivity';

function Shell(props: { state: string; mascot: MascotState; header?: ReactNode; children: ReactNode }) {
  return (
    <>
      <SkyBackground />
      <main className="nubo-screen" data-testid="screen" data-state={props.state}>
        <header className="nubo-header">
          <Panel className="flex items-center gap-5 px-6 py-3">
            <h1 className="m-0 text-prompt font-semibold">{strings.appName}</h1>
            {props.header}
          </Panel>
        </header>
        <div className="nubo-mascot-zone" data-testid="mascot-zone">
          <Mascot state={props.mascot} data-testid="mascot" />
        </div>
        <div className="nubo-content">{props.children}</div>
      </main>
    </>
  );
}

export function ActivityScreen(props: UseActivityOptions = {}) {
  const { ready, snapshot, remainingMs, unsaved, persistent, send, startNew } = useActivity(props);

  if (!ready || !snapshot) {
    return (
      <Shell state="booting" mascot="wait">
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
  const showTime = inRunning || snapshot.matches('paused') || snapshot.matches('hidden');

  const result = context.lastAnswer?.result;
  let mascot: MascotState = 'wait';
  if (snapshot.matches('idle')) mascot = 'greet';
  else if (snapshot.matches('paused') || snapshot.matches('hidden')) mascot = 'rest';
  else if (done) mascot = 'celebrate';
  else if (snapshot.matches('loadError')) mascot = 'encourage';
  else if (feedback && result) mascot = result === 'correct' ? 'celebrate' : 'encourage';

  const solutionLabel = exercise?.options.find((o) => o.id === exercise.solutionOptionId)?.label ?? '';

  return (
    <Shell
      state={done ? 'completed' : stateName(snapshot.value)}
      mascot={mascot}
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

      {snapshot.matches('idle') && (
        <Panel className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.welcomeTitle}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.welcomeText}</p>
          <MagicButton data-testid="start" onClick={() => send({ type: 'START' })}>
            {strings.start}
          </MagicButton>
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
        <section aria-live="polite" className="grid gap-5">
          <Panel>
            <h2 data-testid="prompt" className="m-0 text-prompt font-semibold">
              {exercise.prompt}
            </h2>
          </Panel>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-5 p-0">
            {exercise.options.map((option) => {
              const chosen = context.lastAnswer?.optionId === option.id;
              const isSolution = exercise.solutionOptionId === option.id;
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
              return (
                <li key={option.id} className="relative">
                  <OptionCard
                    data-testid={`option-${option.id}`}
                    state={state}
                    statusLabel={statusLabel}
                    disabled={!canAnswer}
                    onClick={() => send({ type: 'SUBMIT', optionId: option.id })}
                  >
                    {option.label}
                  </OptionCard>
                  {state === 'chosen-correct' && <Sparkles />}
                </li>
              );
            })}
          </ul>
          <div className="flex min-h-24 items-center gap-5">
            {feedback && context.lastAnswer && (
              <Panel
                role="status"
                data-testid="feedback"
                className="nubo-fade-in flex flex-1 items-center gap-3 py-4 text-prompt font-semibold"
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
                    <span>{strings.incorrect(solutionLabel)}</span>
                  </>
                )}
              </Panel>
            )}
            {(canAnswer || feedback) && (
              <MagicButton
                variant="secondary"
                className="ml-auto"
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
          <MagicButton data-testid="resume" onClick={() => send({ type: 'RESUME' })}>
            {strings.resume}
          </MagicButton>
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
        <Panel data-testid="finished" className="grid justify-items-start gap-4">
          <h2 className="m-0 text-prompt font-semibold">{strings.finished}</h2>
          <p className="m-0 text-body text-ink-soft">{strings.finishedText}</p>
          <p className="m-0 text-body">
            {strings.answered}: <strong data-testid="answered-count">{context.attemptCount}</strong>
          </p>
          <MagicButton data-testid="start-another" onClick={startNew}>
            {strings.startAnother}
          </MagicButton>
        </Panel>
      )}
    </Shell>
  );
}
