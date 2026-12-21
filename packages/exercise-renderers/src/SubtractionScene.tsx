import { NumberOptions, SceneSvg, type SceneProps } from './scene';

/** All the objects, some of them go away (crossed out at level 1, faded at level 2), then tap or type how many are left. */
export function SubtractionScene(props: SceneProps) {
  const p = props.exercise.params;
  if (p.template !== 'subtraction') throw new Error('SubtractionScene needs a subtraction exercise');
  return (
    <div className="nubo-exercise" data-template="subtraction" data-testid="exercise-scene">
      <div className="nubo-scene" data-testid="scene" data-left={p.a - p.b}>
        <SceneSvg exercise={props.exercise} groups={[p.objects]} removed={p.removed} crossed={props.exercise.level === 1} />
      </div>
      <NumberOptions {...props} />
    </div>
  );
}
