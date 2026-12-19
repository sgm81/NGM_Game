import { cn } from '../cn';
import { SkyArt } from '../assets/SkyArt';

/** Full-screen illustrated sky, always behind the content. Decorative. */
export function SkyBackground({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-testid="sky"
      className={cn('pointer-events-none fixed inset-0 -z-10 h-full w-full', className)}
    >
      <SkyArt />
    </svg>
  );
}
