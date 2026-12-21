import type { SeriesAttribute, SeriesItem } from '@nubo/shared-types';
import { OptionCard, Sparkles } from '@nubo/ui';
import { SHAPE_COLOR_NAMES } from './assets/ShapeArt';
import { SeriesTile } from './assets/SeriesArt';
import { SERIES_KIND_LABELS } from './shape-names';
import type { SceneProps } from './scene';

/** Name of a figure for screen readers: its shape, and its colour when the colour is what changes. */
const nameOf = (item: SeriesItem, attribute: SeriesAttribute): string =>
  attribute === 'shape' ? SERIES_KIND_LABELS[item.kind] : `${SERIES_KIND_LABELS[item.kind]} ${SHAPE_COLOR_NAMES[item.color]}`;

/**
 * A series to continue or complete: the row of figures (not tappable, with the gap as a tile with a question mark)
 * and under it the options to tap. The whole series always sits on one row, even on a tablet in portrait.
 */
export function SeriesScene({ exercise, disabled, optionView, onSelect, labels }: SceneProps) {
  const p = exercise.params;
  if (p.template !== 'series') throw new Error('SeriesScene needs a series exercise');
  const solution = exercise.options.findIndex((o) => o.id === exercise.solutionOptionId);
  // After an answer the gap shows the right figure, so the child sees the series complete.
  const revealed = exercise.options.some((o) => {
    const state = optionView(o.id).state;
    return state === 'chosen-correct' || state === 'solution';
  });
  const gapName = labels.gap ?? 'hueco';
  const description = `${labels.series ?? 'Serie'}: ${p.sequence.map((item, i) => (i === p.gap ? gapName : nameOf(item, p.attribute))).join(', ')}`;
  return (
    <div className="nubo-exercise" data-template="series" data-task={p.task} data-testid="exercise-scene">
      <ol
        className="nubo-series"
        role="img"
        aria-label={description}
        data-testid="series"
        style={{ '--n': p.sequence.length } as React.CSSProperties}
      >
        {p.sequence.map((item, i) => (
          <li key={i} data-gap={i === p.gap ? 'true' : undefined} data-testid={i === p.gap ? 'series-gap' : `series-item-${i}`}>
            <SeriesTile item={i === p.gap ? (revealed ? p.choices[solution]! : null) : item} className="block aspect-square w-full" />
          </li>
        ))}
      </ol>
      <ul className="nubo-series-options" data-testid="options">
        {exercise.options.map((option, i) => {
          const choice = p.choices[i]!;
          const view = optionView(option.id);
          return (
            <li key={option.id} className="relative">
              <OptionCard
                variant="group"
                data-testid={`option-${option.id}`}
                aria-label={nameOf(choice, p.attribute)}
                state={view.state}
                statusLabel={view.statusLabel}
                selectedLabel={labels.selected}
                disabled={disabled}
                onClick={() => onSelect(option.id)}
              >
                <SeriesTile item={choice} className="block aspect-square w-full" />
              </OptionCard>
              {view.state === 'chosen-correct' && <Sparkles />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
