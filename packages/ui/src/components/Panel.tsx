import type { HTMLAttributes } from 'react';
import { cn } from '../cn';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** `adult` is the sober variant for the future parent panel: flat, no glow. */
  variant?: 'child' | 'adult';
}

/** Readable parchment surface that sits on top of the illustrated background. */
export function Panel({ variant = 'child', className, ...rest }: PanelProps) {
  return (
    <div
      className={cn(
        'rounded-card bg-parchment p-6 text-ink',
        variant === 'child' ? 'border-4 border-snow shadow-soft' : 'border-2 border-ink-soft',
        className,
      )}
      data-variant={variant}
      {...rest}
    />
  );
}
