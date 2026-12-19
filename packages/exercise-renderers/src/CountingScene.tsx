import { NumberOptions, SceneSvg, type SceneProps } from './scene';

/** Count the objects and tap the digit. */
export function CountingScene(props: SceneProps) {
  const p = props.exercise.params;
  if (p.template !== 'counting') throw new Error('CountingScene needs a counting exercise');
  return (
    <div className="nubo-exercise" data-template="counting" data-testid="exercise-scene">
      <div className="nubo-scene" data-testid="scene">
        <SceneSvg exercise={props.exercise} groups={[p.objects]} />
      </div>
      <NumberOptions {...props} />
    </div>
  );
}
