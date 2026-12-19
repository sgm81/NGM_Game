import { cn } from '../cn';
import { MascotArt, type MascotState } from '../assets/MascotArt';

export type { MascotState };

export interface MascotProps {
  state: MascotState;
  className?: string;
  'data-testid'?: string;
}

/** Nubo, the original mascot. Decorative: hidden from screen readers (D5). */
export function Mascot({ state, className, ...rest }: MascotProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      role="presentation"
      data-mascot={state}
      className={cn('nubo-mascot', `nubo-mascot-${state}`, className)}
      {...rest}
    >
      <MascotArt state={state} />
    </svg>
  );
}
