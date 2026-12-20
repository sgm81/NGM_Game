import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';
import { SpeakerIcon } from '../assets/icons';

export interface SoundToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  enabled: boolean;
  /** Visible text for each state, such as "Sonido: sí" / "Sonido: no". The state is told by text and icon shape, not only color. */
  labels: { on: string; off: string };
  onChange: (enabled: boolean) => void;
}

/** Sound on/off switch (a toggle button with `aria-pressed`). At least 56 px tall. */
export function SoundToggle({ enabled, labels, onChange, className, type = 'button', ...rest }: SoundToggleProps) {
  return (
    <button
      type={type}
      aria-pressed={enabled}
      data-enabled={enabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        'inline-flex min-h-14 min-w-14 cursor-pointer items-center justify-center gap-3 rounded-control border-4 px-5 py-2',
        'border-ink bg-parchment font-sans text-body font-semibold text-ink shadow-soft',
        'transition-transform duration-(--duration-fast) active:scale-95',
        className,
      )}
      {...rest}
    >
      <SpeakerIcon waves={enabled} className="size-9 shrink-0" />
      <span>{enabled ? labels.on : labels.off}</span>
    </button>
  );
}
