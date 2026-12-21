import { OptionCard, Sparkles } from '@nubo/ui';
import type { SceneProps } from './scene';

/**
 * Capital letters to tap (D6): every option is a big letter in the app font. The letter asked for is only said (and
 * written in the prompt), never shown apart, so the child has to find it. The accessible name is «letra eme».
 */
export function LettersScene({ exercise, disabled, optionView, onSelect, labels }: SceneProps) {
  const p = exercise.params;
  if (p.template !== 'letters') throw new Error('LettersScene needs a letters exercise');
  return (
    <div className="nubo-exercise" data-template="letters" data-testid="exercise-scene">
      <ul className="nubo-letters" data-testid="options" style={{ '--n': p.letters.length } as React.CSSProperties}>
        {exercise.options.map((option, i) => {
          const letter = p.letters[i]!;
          const view = optionView(option.id);
          return (
            <li key={option.id} className="relative">
              <OptionCard
                className="nubo-letter-card"
                data-testid={`option-${option.id}`}
                data-letter={letter}
                aria-label={`${labels.letter ?? 'Letra'} ${option.label}`}
                state={view.state}
                statusLabel={view.statusLabel}
                selectedLabel={labels.selected}
                disabled={disabled}
                onClick={() => onSelect(option.id)}
              >
                <span aria-hidden="true">{letter}</span>
              </OptionCard>
              {view.state === 'chosen-correct' && <Sparkles />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
