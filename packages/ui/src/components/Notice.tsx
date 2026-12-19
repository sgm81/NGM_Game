import type { HTMLAttributes } from 'react';
import { cn } from '../cn';

export interface NoticeProps extends HTMLAttributes<HTMLParagraphElement> {
  tone?: 'info' | 'caution';
}

/** Gentle status message (for example "not saved yet"). Icon and text, never only color. */
export function Notice({ tone = 'info', className, children, ...rest }: NoticeProps) {
  return (
    <p
      role="status"
      data-tone={tone}
      className={cn(
        'm-0 flex items-center gap-3 rounded-control border-4 bg-parchment px-4 py-3 text-body text-ink shadow-soft',
        tone === 'caution' ? 'border-gold-deep' : 'border-magic',
        className,
      )}
      {...rest}
    >
      <span aria-hidden="true" className="text-button">
        {tone === 'caution' ? '☁' : '✦'}
      </span>
      <span>{children}</span>
    </p>
  );
}
