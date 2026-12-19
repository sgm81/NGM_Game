import { cn } from '../cn';
import { StarShape } from '../assets/icons';

export interface StarPathProps {
  elapsedMs: number;
  totalMs: number;
  /** Accessible name of the progress bar. */
  label: string;
  className?: string;
  'data-testid'?: string;
}

/**
 * Time as a journey: a calm translucent track that fills with a glowing golden trail, led by a
 * shooting star. No scores, no numbers (RF05). The accessible value stays in the progressbar role.
 */
export function StarPath({ elapsedMs, totalMs, label, className, ...rest }: StarPathProps) {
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
      data-progress={ratio.toFixed(3)}
      className={cn('relative h-16 min-w-56 rounded-pill bg-dusk-1 px-8', className)}
      {...rest}
    >
      <div className="absolute inset-x-8 top-1/2 h-4 -translate-y-1/2 rounded-pill border-2 border-snow/40 bg-snow/20">
        <div
          data-testid="star-path-fill"
          className="h-full rounded-pill bg-linear-to-r from-gold/20 via-gold to-star shadow-glow"
          style={{ width: `${ratio * 100}%` }}
        />
        <StarShape
          data-testid="star-path-comet"
          className="absolute top-1/2 size-11 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_8px_var(--color-star)]"
          style={{ left: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}
