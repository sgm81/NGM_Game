import { AdditionScene } from './AdditionScene';
import { ComparisonScene } from './ComparisonScene';
import { CountingScene } from './CountingScene';
import { SubtractionScene } from './SubtractionScene';
import { SeriesScene } from './SeriesScene';
import { ShapesScene } from './ShapesScene';
import type { SceneProps } from './scene';

/** Draws an exercise from its saved parameters and offers its options. */
export function ExerciseScene(props: SceneProps) {
  switch (props.exercise.params.template) {
    case 'counting':
      return <CountingScene {...props} />;
    case 'comparison':
      return <ComparisonScene {...props} />;
    case 'addition':
      return <AdditionScene {...props} />;
    case 'subtraction':
      return <SubtractionScene {...props} />;
    case 'shapes':
      return <ShapesScene {...props} />;
    case 'series':
      return <SeriesScene {...props} />;
  }
}
