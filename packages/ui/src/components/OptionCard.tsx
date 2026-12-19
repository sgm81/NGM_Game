import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { CheckIcon, CloudQuestionIcon } from '../assets/icons';

export type OptionCardState = 'idle' | 'chosen-correct' | 'chosen-wrong' | 'solution' | 'disabled';

export interface OptionCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: OptionCardState;
  /** Accessible text for the result, such as "correct answer". Read by screen readers. */
  statusLabel?: string;
  /** `number` is a large digit; `group` holds a drawing of a group of objects (RF21). */
  variant?: 'number' | 'group';
}

/** Large touch option. Its result is told by icon and text, not only color (RF07). */
export function OptionCard({
  state = 'idle',
  statusLabel,
  variant = 'number',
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
      data-variant={variant}
      className={cn(
        'relative flex w-full cursor-pointer items-center justify-center rounded-card border-4 bg-parchment',
        variant === 'number' ? 'min-h-36 font-sans text-option font-semibold text-ink' : 'p-1.5',
        'shadow-soft transition-transform duration-(--duration-fast) enabled:active:scale-95',
        'disabled:cursor-default',
        (state === 'idle' || state === 'disabled') && 'border-snow',
        showCheck && 'border-success shadow-glow',
        showQuestion && 'border-dashed border-encourage bg-mist',
        className,
      )}
      {...rest}
    >
      {showCheck && <CheckIcon className="absolute -right-3 -top-3 size-10" />}
      {showQuestion && <CloudQuestionIcon className="absolute -right-3 -top-3 size-10" />}
      <span className={variant === 'group' ? 'block w-full' : undefined}>{children}</span>
      {statusLabel && (showCheck || showQuestion) && <span className="sr-only">{statusLabel}</span>}
    </button>
  );
}
