import { cn } from '../cn';
import { HorizonArt, SkyArt } from '../assets/SkyArt';

/** Height of the bottom band reserved for decorations. Screens keep their content above it. */
export const HORIZON_HEIGHT = '20vh';

/** Illustrated sky behind the content, plus a decorated horizon band at the bottom. Decorative. */
export function SkyBackground({ className }: { className?: string }) {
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
        <SkyArt />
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
      </svg>
    </>
  );
}
