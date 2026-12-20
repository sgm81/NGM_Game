import { OptionCard, Sparkles } from '@nubo/ui';
import { SceneSvg, type SceneProps } from './scene';

/** Each group is a button: tap the one with more. */
export function ComparisonScene({ exercise, disabled, optionView, onSelect, labels }: SceneProps) {
  const p = exercise.params;
  if (p.template !== 'comparison') throw new Error('ComparisonScene needs a comparison exercise');
  return (
    <div className="nubo-exercise" data-template="comparison" data-testid="exercise-scene">
      <ul className="nubo-groups" data-testid="options">
        {exercise.options.map((option) => {
          const side = option.id === 'left' ? 'left' : 'right';
          const view = optionView(option.id);
          return (
            <li key={option.id} className="relative">
              <OptionCard
                variant="group"
                data-testid={`option-${option.id}`}
                aria-label={option.label}
                state={view.state}
                statusLabel={view.statusLabel}
                selectedLabel={labels.selected}
                disabled={disabled}
                onClick={() => onSelect(option.id)}
              >
                <span className="nubo-group block aspect-square w-full overflow-hidden rounded-[1rem]">
                  <SceneSvg
                    exercise={exercise}
                    groups={[side === 'left' ? p.leftObjects : p.rightObjects]}
                    window={side}
                  />
                </span>
              </OptionCard>
              {view.state === 'chosen-correct' && <Sparkles />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
