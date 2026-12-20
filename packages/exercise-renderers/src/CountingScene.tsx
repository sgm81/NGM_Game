import { NumberOptions, SceneSvg, type SceneProps } from './scene';

/** Count the objects and tap the digit. */
export function CountingScene(props: SceneProps) {
  const p = props.exercise.params;
  if (p.template !== 'counting') throw new Error('CountingScene needs a counting exercise');
  const covered = props.stimulusVisible === false;
  return (
    <div className="nubo-exercise" data-template="counting" data-testid="exercise-scene" data-stimulus={covered ? 'covered' : 'shown'}>
      <div className="nubo-scene" data-testid="scene">
        <SceneSvg exercise={props.exercise} groups={[p.objects]} covered={covered} />
        {covered && (
          <p className="sr-only" role="status" data-testid="stimulus-covered">
            {props.labels.covered}
          </p>
        )}
      </div>
      <NumberOptions {...props} />
    </div>
  );
}
