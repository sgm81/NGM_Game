import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { SpeakerIcon } from '../assets/icons';

export interface SpeakerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, such as "Escuchar otra vez". It is the button's only text. */
  label: string;
}

/** Big round loudspeaker button that reads the prompt again. At least 64×64 px. */
export function SpeakerButton({ label, className, type = 'button', ...rest }: SpeakerButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'inline-flex size-16 min-h-16 min-w-16 shrink-0 cursor-pointer items-center justify-center rounded-pill border-4',
        'border-gold-deep bg-gold shadow-soft transition-transform duration-(--duration-fast) active:scale-95',
        className,
      )}
      {...rest}
    >
      <SpeakerIcon className="size-10" />
    </button>
  );
}
