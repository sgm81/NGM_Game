import { AdditionScene } from './AdditionScene';
import { ComparisonScene } from './ComparisonScene';
import { CountingScene } from './CountingScene';
import { LettersScene } from './LettersScene';
import { SeriesScene } from './SeriesScene';
import { ShapesScene } from './ShapesScene';
import { SoundsScene } from './SoundsScene';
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
    case 'shapes':
      return <ShapesScene {...props} />;
    case 'series':
      return <SeriesScene {...props} />;
    case 'letters':
      return <LettersScene {...props} />;
    case 'sounds':
      return <SoundsScene {...props} />;
  }
}
