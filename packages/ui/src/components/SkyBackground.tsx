import { cn } from '../cn';
import { BALLERINA_SPOT, CircusArt, HorizonArt } from '../assets/CircusArt';
import type { BallerinaState } from '../assets/BallerinaArt';
import { Ballerina } from './Ballerina';

/** Height of the bottom band reserved for decorations. Screens keep their content above it. */
export const HORIZON_HEIGHT = '20vh';

/**
 * Illustrated big top behind the content, plus a decorated arena band at the bottom with the
 * companion ballerina dancing in the circus ring. Decorative.
 */
export function SkyBackground({ className, ballerina }: { className?: string; ballerina?: BallerinaState }) {
  return (
    <>
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
        data-testid="sky"
        className={cn('pointer-events-none fixed inset-0 -z-20 h-full w-full', className)}
      >
        <CircusArt />
      </svg>
      <svg
        viewBox="0 0 1200 280"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
        focusable="false"
        data-testid="horizon"
        className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 w-full overflow-hidden"
        style={{ height: HORIZON_HEIGHT }}
      >
        <HorizonArt />
        {ballerina && <Ballerina state={ballerina} {...BALLERINA_SPOT} />}
      </svg>
    </>
  );
}
