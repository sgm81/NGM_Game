import { OptionCard, Sparkles } from '@nubo/ui';
import { WordPicture } from './assets/WordArt';
import type { SceneProps } from './scene';

/**
 * Sounds (D6). Level 1: the model picture (not tappable) and 3 pictures to tap. Level 2: the picture of a word with
 * its first syllable and an empty tile for the missing one, and 3 syllables to tap. The accessible names are the words.
 */
export function SoundsScene({ exercise, disabled, optionView, onSelect, labels }: SceneProps) {
  const p = exercise.params;
  if (p.template !== 'sounds') throw new Error('SoundsScene needs a sounds exercise');
  const initial = p.task === 'initial';
  const modelWord = (initial ? p.target : p.word)!;
  const firstSyllable = (p.first ?? '').toUpperCase();
  const count = exercise.options.length;
  return (
    <div className="nubo-exercise" data-template="sounds" data-task={p.task} data-testid="exercise-scene">
      <div className="nubo-sounds-model" data-testid="sound-model">
        <figure className="nubo-sounds-picture m-0" aria-label={`${labels.model ?? 'Modelo'}: ${modelWord}`}>
          <WordPicture word={modelWord} className="block h-full w-full" />
        </figure>
        {!initial && (
          <p className="nubo-syllable-strip m-0" data-testid="syllable-strip" aria-label={`${firstSyllable}, ${labels.gap ?? 'hueco'}`}>
            <span className="nubo-syllable-tile" aria-hidden="true">{firstSyllable}</span>
            <span className="nubo-syllable-tile" data-gap="true" aria-hidden="true">?</span>
          </p>
        )}
      </div>
      <ul className="nubo-sounds-options" data-testid="options" data-kind={initial ? 'pictures' : 'syllables'} style={{ '--n': count } as React.CSSProperties}>
        {exercise.options.map((option, i) => {
          const view = optionView(option.id);
          const word = initial ? p.words![i]! : null;
          const syllable = initial ? null : p.syllables![i]!;
          return (
            <li key={option.id} className="relative">
              <OptionCard
                variant={initial ? 'group' : 'number'}
                className={initial ? undefined : 'nubo-syllable-card'}
                data-testid={`option-${option.id}`}
                aria-label={initial ? option.label : `${labels.syllable ?? 'Sílaba'} ${option.label}`}
                state={view.state}
                statusLabel={view.statusLabel}
                selectedLabel={labels.selected}
                disabled={disabled}
                onClick={() => onSelect(option.id)}
              >
                {word ? <WordPicture word={word} className="block aspect-square w-full" /> : <span aria-hidden="true">{syllable!.toUpperCase()}</span>}
              </OptionCard>
              {view.state === 'chosen-correct' && <Sparkles />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
