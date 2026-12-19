import { NumberOptions, SceneSvg, type SceneProps } from './scene';

/** Two separate groups, then tap the digit of the total. */
export function AdditionScene(props: SceneProps) {
  const p = props.exercise.params;
  if (p.template !== 'addition') throw new Error('AdditionScene needs an addition exercise');
  return (
    <div className="nubo-exercise" data-template="addition" data-testid="exercise-scene">
      <div className="nubo-scene" data-testid="scene">
        <SceneSvg exercise={props.exercise} groups={[p.aObjects, p.bObjects]} divider />
      </div>
      <NumberOptions {...props} />
    </div>
  );
}
