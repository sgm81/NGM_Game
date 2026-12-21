import type { Exercise, ScenePoint } from '@nubo/shared-types';
import { OptionCard, Sparkles, type OptionCardState } from '@nubo/ui';
import { NumberKeypad, type KeypadKey, type KeypadLabels } from './NumberKeypad';
import { ObjectArt } from './assets/ObjectArt';
import { CoverArt } from './assets/CoverArt';
import { SCENE_H, SCENE_W, ThemeBackdrop } from './assets/ThemeArt';

/**
 * Object radius relative to the scene height, as in the generators (OBJECT_RADIUS and
 * COMPARISON_OBJECT_RADIUS; a test keeps the two copies equal). The art is 10 units from its
 * center to its edge, so it fills the circle the generators reserve for each object.
 */
export const RADIUS = { counting: 0.1, addition: 0.1, subtraction: 0.1, comparison: 0.095 } as const;
/** Template whose scene is a layer of objects at normalized points. */
export type ObjectTemplate = keyof typeof RADIUS;
const objectScale = (radius: number) => (radius * SCENE_H) / 10;

export interface OptionView {
  state: OptionCardState;
  statusLabel?: string;
}

export interface SceneProps {
  exercise: Exercise;
  disabled: boolean;
  optionView: (optionId: string) => OptionView;
  /** The child picked an option (nothing is sent until they confirm). */
  onSelect: (optionId: string) => void;
  /**
   * The stimulus is on screen (RF21). `false` covers the objects with a veil; the options and the keypad
   * stay. Defaults to `true`: only the exercises with a brief or hidden stimulus ever cover it.
   */
  stimulusVisible?: boolean;
  /** Text typed so far on the keypad, for exercises answered with it. */
  typed?: string;
  /** A key of the on-screen keypad. */
  onKey?: (key: KeypadKey) => void;
  labels: SceneLabels;
}

export interface SceneLabels {
  selected: string;
  /** Spoken to a screen reader while the stimulus is covered. */
  covered: string;
  /** Accessible name of the model shown in shape exercises. Defaults to «Modelo». */
  model?: string;
  /** Accessible names of the series (the list, and the figure that is missing). Default «Serie» and «hueco». */
  series?: string;
  gap?: string;
  keypad: KeypadLabels;
}

/** The objects of one group, each marked with `data-object` for tests. */
export function ObjectsLayer({
  points,
  kind,
  radius,
  removed,
  crossed = false,
}: {
  points: readonly ScenePoint[];
  kind: string;
  radius: number;
  /** Indexes of the objects that go away (subtraction): they stay in place, faded, and `crossed` strikes them out. */
  removed?: readonly number[];
  crossed?: boolean;
}) {
  return (
    <>
      {points.map((p, i) => {
        const gone = removed?.includes(i) ?? false;
        return (
          <g
            key={i}
            data-object={kind}
            transform={`translate(${p.x * SCENE_W} ${p.y * SCENE_H}) scale(${objectScale(radius)})`}
          >
            {gone ? (
              <>
                <g className="nubo-removed" data-removed={crossed ? 'crossed' : 'faded'}>
                  <ObjectArt kind={kind} variant={i} />
                </g>
                {crossed && (
                  <g className="nubo-cross" strokeLinecap="round" fill="none" data-cross="">
                    <path d="M-8 -8 L8 8 M8 -8 L-8 8" strokeWidth="5.4" style={{ stroke: 'var(--color-snow)' }} />
                    <path d="M-8 -8 L8 8 M8 -8 L-8 8" strokeWidth="3" style={{ stroke: 'var(--color-circus-berry)' }} />
                  </g>
                )}
              </>
            ) : (
              <ObjectArt kind={kind} variant={i} />
            )}
          </g>
        );
      })}
    </>
  );
}

/** Drawing of the scene. `window` shows only a part of it (a group of a comparison). */
export function SceneSvg({
  exercise,
  groups,
  window = 'full',
  divider = false,
  covered = false,
  removed,
  crossed,
}: {
  exercise: Exercise;
  groups: ReadonlyArray<readonly ScenePoint[]>;
  window?: 'full' | 'left' | 'right';
  divider?: boolean;
  /** Draw the veil instead of the objects. */
  covered?: boolean;
  /** Subtraction: indexes of the objects of the (only) group that go away. */
  removed?: readonly number[];
  crossed?: boolean;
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
      {covered ? (
        <CoverArt />
      ) : (
        groups.map((points, i) => (
          <ObjectsLayer
            key={i}
            points={points}
            kind={exercise.objectKind}
            radius={RADIUS[exercise.params.template as ObjectTemplate]}
            removed={removed}
            crossed={crossed}
          />
        ))
      )}
    </svg>
  );
}

/** Four digits to tap, as large cards; or the keypad when the exercise is typed. */
export function NumberOptions({ exercise, disabled, optionView, onSelect, typed, onKey, labels }: SceneProps) {
  if (exercise.answerMode === 'keypad') {
    return <NumberKeypad value={typed ?? ''} disabled={disabled} labels={labels.keypad} onKey={onKey ?? (() => {})} />;
  }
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
              selectedLabel={labels.selected}
              disabled={disabled}
              onClick={() => onSelect(option.id)}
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
