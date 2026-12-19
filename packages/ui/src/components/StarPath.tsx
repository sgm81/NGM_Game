import { cn } from '../cn';
import { StarShape } from '../assets/icons';

export interface StarPathProps {
  elapsedMs: number;
  totalMs: number;
  /** Accessible name of the progress bar. */
  label: string;
  stars?: number;
  className?: string;
  'data-testid'?: string;
}

/** Time as a path of stars that light up with active time. No visible numbers (RF05). */
export function StarPath({ elapsedMs, totalMs, label, stars = 10, className, ...rest }: StarPathProps) {
  const ratio = Math.min(1, Math.max(0, elapsedMs / totalMs));
  const totalSeconds = Math.round(totalMs / 1000);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={totalSeconds}
      aria-valuenow={Math.min(totalSeconds, Math.round(elapsedMs / 1000))}
      data-testid="star-path"
      className={cn('relative h-14 min-w-56 rounded-pill bg-dusk-1 px-5', className)}
      {...rest}
    >
      <div className="absolute inset-x-5 top-1/2 h-3 -translate-y-1/2 rounded-pill bg-ink">
        <div
          data-testid="star-path-fill"
          className="h-full rounded-pill bg-star"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <div className="absolute inset-x-5 top-0 h-full">
        {Array.from({ length: stars }, (_, i) => {
          const lit = ratio >= (i + 1) / stars - 1e-9;
          return (
            <StarShape
              key={i}
              data-lit={lit}
              className={cn(
                'absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2',
                lit ? 'drop-shadow-[0_0_6px_var(--color-star)]' : 'opacity-55',
              )}
              style={{ left: `${((i + 1) / stars) * 100}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}
