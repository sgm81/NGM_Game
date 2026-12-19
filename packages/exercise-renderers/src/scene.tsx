import type { Exercise, ScenePoint } from '@nubo/shared-types';
import { OptionCard, Sparkles, type OptionCardState } from '@nubo/ui';
import { ObjectArt } from './assets/ObjectArt';
import { SCENE_H, SCENE_W, ThemeBackdrop } from './assets/ThemeArt';

/** Object radius (relative to the scene height, as in the generators) times a little extra for the art. */
const OBJECT_SCALE = (0.065 * SCENE_H * 1.1) / 10;

export interface OptionView {
  state: OptionCardState;
  statusLabel?: string;
}

export interface SceneProps {
  exercise: Exercise;
  disabled: boolean;
  optionView: (optionId: string) => OptionView;
  onSubmit: (optionId: string) => void;
}

/** The objects of one group, each marked with `data-object` for tests. */
export function ObjectsLayer({ points, kind }: { points: readonly ScenePoint[]; kind: string }) {
  return (
    <>
      {points.map((p, i) => (
        <g
          key={i}
          data-object={kind}
          transform={`translate(${p.x * SCENE_W} ${p.y * SCENE_H}) scale(${OBJECT_SCALE})`}
        >
          <ObjectArt kind={kind} />
        </g>
      ))}
    </>
  );
}

/** Drawing of the scene. `window` shows only a part of it (a group of a comparison). */
export function SceneSvg({
  exercise,
  groups,
  window = 'full',
  divider = false,
}: {
  exercise: Exercise;
  groups: ReadonlyArray<readonly ScenePoint[]>;
  window?: 'full' | 'left' | 'right';
  divider?: boolean;
}) {
  const x0 = window === 'right' ? SCENE_W / 2 : 0;
  const width = window === 'full' ? SCENE_W : SCENE_W / 2;
  return (
    <svg
      viewBox={`${x0} 0 ${width} ${SCENE_H}`}
      aria-hidden="true"
      focusable="false"
      data-scene={exercise.theme}
      className="nubo-scene-svg block h-full w-full"
    >
      <ThemeBackdrop theme={exercise.theme} />
      {divider && (
        <>
          <rect x={SCENE_W / 2} width={SCENE_W / 2} height={SCENE_H} style={{ fill: 'var(--color-snow)' }} opacity="0.12" />
          <line
            x1={SCENE_W / 2}
            x2={SCENE_W / 2}
            y1="4"
            y2={SCENE_H - 4}
            strokeDasharray="1 3.2"
            strokeWidth="1.4"
            strokeLinecap="round"
            style={{ stroke: 'var(--color-snow)' }}
            opacity="0.85"
          />
        </>
      )}
      {groups.map((points, i) => (
        <ObjectsLayer key={i} points={points} kind={exercise.objectKind} />
      ))}
    </svg>
  );
}

/** Four digits to tap, as large cards. */
export function NumberOptions({ exercise, disabled, optionView, onSubmit }: SceneProps) {
  return (
    <ul className="nubo-options" data-testid="options">
      {exercise.options.map((option) => {
        const view = optionView(option.id);
        return (
          <li key={option.id} className="relative">
            <OptionCard
              className="nubo-option"
              data-testid={`option-${option.id}`}
              state={view.state}
              statusLabel={view.statusLabel}
              disabled={disabled}
              onClick={() => onSubmit(option.id)}
            >
              {option.label}
            </OptionCard>
            {view.state === 'chosen-correct' && <Sparkles />}
          </li>
        );
      })}
    </ul>
  );
}
