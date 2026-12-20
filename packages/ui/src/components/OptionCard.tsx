import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { CheckIcon, CloudQuestionIcon, StarShape } from '../assets/icons';

/** `selected`: picked but not sent yet (RF20). */
export type OptionCardState = 'idle' | 'selected' | 'chosen-correct' | 'chosen-wrong' | 'solution' | 'disabled';

export interface OptionCardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: OptionCardState;
  /** Accessible text for the result, such as "correct answer". Read by screen readers. */
  statusLabel?: string;
  /** Accessible text of the `selected` state, such as "elegida". */
  selectedLabel?: string;
  /** `number` is a large digit; `group` holds a drawing of a group of objects (RF21). */
  variant?: 'number' | 'group';
}

/** Large touch option. Its result is told by icon and text, not only color (RF07). */
export function OptionCard({
  state = 'idle',
  statusLabel,
  selectedLabel = 'Elegida',
  variant = 'number',
  className,
  children,
  type = 'button',
  ...rest
}: OptionCardProps) {
  const showCheck = state === 'chosen-correct' || state === 'solution';
  const showQuestion = state === 'chosen-wrong';
  const showSelected = state === 'selected';
  return (
    <button
      type={type}
      data-state={state}
      data-variant={variant}
      aria-pressed={showSelected ? true : state === 'idle' ? false : undefined}
      className={cn(
        'relative flex w-full cursor-pointer items-center justify-center rounded-card border-4 bg-parchment',
        variant === 'number' ? 'min-h-36 font-sans text-option font-semibold text-ink' : 'p-1.5',
        'shadow-soft transition-transform duration-(--duration-fast) enabled:active:scale-95',
        'disabled:cursor-default',
        (state === 'idle' || state === 'disabled') && 'border-snow',
        // Picked, not sent: a thick gold frame with a star seal, unlike the green check of a right answer.
        showSelected && 'border-gold-deep bg-star shadow-glow',
        showCheck && 'border-success shadow-glow',
        showQuestion && 'border-dashed border-encourage bg-mist',
        className,
      )}
      {...rest}
    >
      {showCheck && <CheckIcon className="absolute -right-3 -top-3 size-10" />}
      {showQuestion && <CloudQuestionIcon className="absolute -right-3 -top-3 size-10" />}
      {showSelected && <StarShape className="absolute -right-3 -top-3 size-11" data-icon="selected" />}
      <span className={variant === 'group' ? 'block w-full' : undefined}>{children}</span>
      {showSelected && <span className="sr-only">{selectedLabel}</span>}
      {statusLabel && (showCheck || showQuestion) && <span className="sr-only">{statusLabel}</span>}
    </button>
  );
}
