import { OptionCard, Sparkles } from '@nubo/ui';
import { ShapeFlag, shapeAccessibleName } from './assets/ShapeArt';
import { SHAPE_KIND_NAMES } from './shape-names';
import type { SceneProps } from './scene';

/** Shapes to tap: every option is a flag with a shape on it, and `match` shows the model above or beside them. */
export function ShapesScene({ exercise, disabled, optionView, onSelect, labels }: SceneProps) {
  const p = exercise.params;
  if (p.template !== 'shapes') throw new Error('ShapesScene needs a shapes exercise');
  return (
    <div className="nubo-exercise" data-template="shapes" data-task={p.task} data-testid="exercise-scene">
      {p.model && (
        <figure
          className="nubo-shape-model m-0"
          data-testid="shape-model"
          aria-label={`${labels.model ?? 'Modelo'}: ${shapeAccessibleName(SHAPE_KIND_NAMES[p.model.kind], p.model.color)}`}
        >
          <ShapeFlag shape={p.model} className="block h-full w-full" />
        </figure>
      )}
      <ul className="nubo-shapes" data-testid="options" style={{ '--n': p.shapes.length } as React.CSSProperties}>
        {exercise.options.map((option, i) => {
          const shape = p.shapes[i]!;
          const view = optionView(option.id);
          return (
            <li key={option.id} className="relative">
              <OptionCard
                variant="group"
                data-testid={`option-${option.id}`}
                aria-label={shapeAccessibleName(option.label, shape.color)}
                state={view.state}
                statusLabel={view.statusLabel}
                selectedLabel={labels.selected}
                disabled={disabled}
                onClick={() => onSelect(option.id)}
              >
                <ShapeFlag shape={shape} className="nubo-shape block aspect-square w-full" />
              </OptionCard>
              {view.state === 'chosen-correct' && <Sparkles />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
