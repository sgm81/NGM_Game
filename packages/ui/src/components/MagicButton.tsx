import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../cn';

export interface MagicButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

/** Main (gold) or secondary (violet) action. At least 56 px tall, so well above 44×44. */
export function MagicButton({ variant = 'primary', className, type = 'button', ...rest }: MagicButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-14 min-w-14 cursor-pointer items-center justify-center gap-2 rounded-control border-4 px-8 py-2',
        'font-sans text-button font-semibold shadow-soft transition-transform duration-(--duration-fast) active:scale-95',
        variant === 'primary' ? 'border-gold-deep bg-gold text-ink' : 'border-ink bg-magic text-snow',
        className,
      )}
      data-variant={variant}
      {...rest}
    />
  );
}
