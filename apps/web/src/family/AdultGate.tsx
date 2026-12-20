import { MagicButton, Panel } from '@nubo/ui';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { checkGateAnswer, createGateQuestion, type GateQuestion } from './gate';
import { family } from './strings';

/** The question for adults (RF01): no PIN, a new multiplication after every mistake, no lockout. */
export function AdultGate(props: { onPassed: () => void; onBack: () => void; random?: () => number }) {
  const { onPassed, onBack, random } = props;
  const [question, setQuestion] = useState<GateQuestion>(() => createGateQuestion(random));
  const [missed, setMissed] = useState(false);
  const [text, setText] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), [question]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (checkGateAnswer(question, text)) {
      onPassed();
      return;
    }
    setMissed(true);
    setText('');
    setQuestion((previous) => createGateQuestion(random, previous));
  };

  return (
    <Panel variant="adult" className="mx-auto grid max-w-xl gap-4" data-testid="gate">
      <h2 className="m-0 text-prompt font-semibold">{family.gateTitle}</h2>
      <p className="m-0 text-body text-ink-soft">{family.gateText}</p>
      {missed && (
        <p role="alert" data-testid="gate-wrong" className="m-0 text-body font-semibold text-encourage">
          {family.gateWrong}
        </p>
      )}
      <form onSubmit={submit} className="grid gap-3">
        <label htmlFor="gate-answer" className="text-prompt font-semibold" data-testid="gate-question">
          {family.gateQuestion(question.a, question.b)}
        </label>
        <input
          id="gate-answer"
          ref={input}
          type="number"
          inputMode="numeric"
          autoComplete="off"
          min={0}
          step={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          data-testid="gate-input"
          className="min-h-14 w-48 rounded-control border-2 border-ink-soft bg-snow px-4 text-prompt text-ink"
        />
        <div className="flex flex-wrap gap-3">
          <MagicButton type="submit" data-testid="gate-submit">
            {family.gateSubmit}
          </MagicButton>
          <MagicButton variant="secondary" onClick={onBack} data-testid="family-back">
            {family.back}
          </MagicButton>
        </div>
      </form>
    </Panel>
  );
}
