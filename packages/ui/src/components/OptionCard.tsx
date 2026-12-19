import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { CheckIcon, CloudQuestionIcon } from '../assets/icons';

export type OptionCardState = 'idle' | 'chosen-correct' | 'chosen-wrong' | 'solution' | 'disabled';

export interface OptionCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: OptionCardState;
  /** Accessible text for the result, such as "correct answer". Read by screen readers. */
  statusLabel?: string;
}

/** Large touch option. Its result is told by icon and text, not only color (RF07). */
export function OptionCard({
  state = 'idle',
  statusLabel,
  className,
  children,
  type = 'button',
  ...rest
}: OptionCardProps) {
  const showCheck = state === 'chosen-correct' || state === 'solution';
  const showQuestion = state === 'chosen-wrong';
  return (
    <button
      type={type}
      data-state={state}
      className={cn(
        'relative flex min-h-32 w-full cursor-pointer items-center justify-center rounded-card border-4 bg-parchment',
        'font-sans text-option font-semibold text-ink shadow-soft transition-transform duration-(--duration-fast) enabled:active:scale-95',
        'disabled:cursor-default',
        (state === 'idle' || state === 'disabled') && 'border-magic',
        showCheck && 'border-success shadow-glow',
        showQuestion && 'border-dashed border-encourage bg-mist',
        className,
      )}
      {...rest}
    >
      {showCheck && <CheckIcon className="absolute -right-3 -top-3 size-10" />}
      {showQuestion && <CloudQuestionIcon className="absolute -right-3 -top-3 size-10" />}
      <span>{children}</span>
      {statusLabel && (showCheck || showQuestion) && <span className="sr-only">{statusLabel}</span>}
    </button>
  );
}
