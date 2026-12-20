import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { SpeakerIcon } from '../assets/icons';

export interface SpeakerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, such as "Escuchar otra vez". It is the button's only text. */
  label: string;
  /**
   * Shown but not active (for example during the correction): dimmed, `aria-disabled`, and a press
   * does nothing. The button keeps its place so the prompt next to it does not move.
   */
  inactive?: boolean;
}

/** Big round loudspeaker button that reads the prompt again. At least 64×64 px. */
export function SpeakerButton({ label, className, type = 'button', inactive = false, onClick, ...rest }: SpeakerButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-disabled={inactive || undefined}
      data-inactive={inactive || undefined}
      onClick={inactive ? undefined : onClick}
      className={cn(
        'inline-flex size-16 min-h-16 min-w-16 shrink-0 items-center justify-center rounded-pill border-4',
        'border-gold-deep bg-gold shadow-soft transition-transform duration-(--duration-fast)',
        inactive ? 'cursor-default opacity-45' : 'cursor-pointer active:scale-95',
        className,
      )}
      {...rest}
    >
      <SpeakerIcon className="size-10" />
    </button>
  );
}
