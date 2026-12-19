import { ACTIVITY_DURATION_MS } from '@nubo/exercise-engine';
import { strings } from '../strings';
import { formatClock, stateName } from './format';
import { useActivity, type UseActivityOptions } from './useActivity';

export function ActivityScreen(props: UseActivityOptions = {}) {
  const { ready, snapshot, remainingMs, unsaved, persistent, send, startNew } = useActivity(props);

  if (!ready || !snapshot) {
    return (
      <main className="screen" data-state="booting">
        <p role="status">{strings.loadingApp}</p>
      </main>
    );
  }

  const context = snapshot.context;
  const done = snapshot.status === 'done';
  const exercise = context.currentExercise;
  const elapsedMs = ACTIVITY_DURATION_MS - remainingMs;
  const inRunning = snapshot.matches('running');
  const feedback = snapshot.matches({ running: 'feedback' });
  const canAnswer = snapshot.matches({ running: 'presenting' });

  return (
    <main className="screen" data-testid="screen" data-state={done ? 'completed' : stateName(snapshot.value)}>
      <header className="topbar">
        <h1>{strings.appName}</h1>
        {(inRunning || snapshot.matches('paused') || snapshot.matches('hidden')) && (
          <div className="time">
            <div
              className="bar"
              role="progressbar"
              aria-label={strings.timeLabel}
              aria-valuemin={0}
              aria-valuemax={ACTIVITY_DURATION_MS / 1000}
              aria-valuenow={Math.round(elapsedMs / 1000)}
            >
              <div className="bar-fill" style={{ width: `${(elapsedMs / ACTIVITY_DURATION_MS) * 100}%` }} />
            </div>
            <span data-testid="remaining">
              {strings.remaining} <strong>{formatClock(remainingMs)}</strong>
            </span>
          </div>
        )}
      </header>

      {unsaved && (
        <p className="banner warn" role="status" data-testid="unsaved">
          {strings.unsaved}
        </p>
      )}
      {!persistent && (
        <p className="banner warn" role="status">
          {strings.notPersistent}
        </p>
      )}

      {snapshot.matches('idle') && (
        <button className="primary" data-testid="start" onClick={() => send({ type: 'START' })}>
          {strings.start}
        </button>
      )}

      {snapshot.matches('loading') && <p role="status">{strings.loadingExercise}</p>}

      {snapshot.matches('loadError') && (
        <div>
          <p role="alert">{strings.loadFailed}</p>
          <button className="primary" onClick={() => send({ type: 'RETRY' })}>
            {strings.retry}
          </button>
        </div>
      )}

      {inRunning && exercise && (
        <section aria-live="polite">
          <h2 data-testid="prompt">{exercise.prompt}</h2>
          <ul className="options">
            {exercise.options.map((option) => {
              const chosen = context.lastAnswer?.optionId === option.id;
              const isSolution = exercise.solutionOptionId === option.id;
              const mark = feedback ? (isSolution ? '✓' : chosen ? '✗' : '') : '';
              return (
                <li key={option.id}>
                  <button
                    className={`option${feedback && isSolution ? ' right' : ''}${feedback && chosen && !isSolution ? ' wrong' : ''}`}
                    data-testid={`option-${option.id}`}
                    disabled={!canAnswer}
                    onClick={() => send({ type: 'SUBMIT', optionId: option.id })}
                  >
                    <span aria-hidden="true" className="mark">
                      {mark}
                    </span>
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
          {feedback && context.lastAnswer && (
            <p role="status" data-testid="feedback">
              {context.lastAnswer.result === 'correct'
                ? `✓ ${strings.correct}`
                : `✗ ${strings.incorrect} ${exercise.options.find((o) => o.id === exercise.solutionOptionId)?.label}`}
            </p>
          )}
          {(canAnswer || feedback) && (
            <button className="secondary" data-testid="pause" onClick={() => send({ type: 'PAUSE' })}>
              {strings.pause}
            </button>
          )}
        </section>
      )}

      {snapshot.matches('paused') && (
        <section>
          <h2>{strings.paused}</h2>
          {context.restored && <p>{strings.welcomeBack}</p>}
          <button className="primary" data-testid="resume" onClick={() => send({ type: 'RESUME' })}>
            {strings.resume}
          </button>
        </section>
      )}

      {snapshot.matches('hidden') && <p role="status">{strings.pageHidden}</p>}

      {done && (
        <section data-testid="finished">
          <h2>{strings.finished}</h2>
          <p>
            {strings.answered}: <strong data-testid="answered-count">{context.attemptCount}</strong>
          </p>
          <button className="primary" data-testid="start-another" onClick={startNew}>
            {strings.startAnother}
          </button>
        </section>
      )}
    </main>
  );
}
