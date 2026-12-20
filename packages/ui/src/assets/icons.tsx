import type { SVGProps } from 'react';
import { fill, stroke } from '../cn';

type IconProps = SVGProps<SVGSVGElement>;

/** Checkmark inside a round badge: the "right answer" mark (shape, not only color). */
export function CheckIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" data-icon="check" {...props}>
      <circle cx="20" cy="20" r="18" style={fill('success')} />
      <path
        d="M11 21 L18 28 L30 13"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={stroke('snow')}
      />
    </svg>
  );
}

/** A little cloud with a question mark: "let's try again", never a cross. */
export function CloudQuestionIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" data-icon="cloud-question" {...props}>
      <circle cx="20" cy="20" r="18" style={fill('encourage')} />
      <g style={fill('snow')}>
        <circle cx="14" cy="23" r="5" />
        <circle cx="21" cy="20" r="7" />
        <circle cx="27" cy="24" r="4.5" />
        <rect x="14" y="23" width="14" height="5" rx="2.5" />
      </g>
      <text
        x="21"
        y="26"
        textAnchor="middle"
        fontSize="13"
        fontWeight="700"
        style={{ ...fill('encourage'), fontFamily: 'var(--font-sans)' }}
      >
        ?
      </text>
    </svg>
  );
}

/** An eye: «look again». Shape and text, never color alone. */
export function EyeIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" data-icon="eye" {...props}>
      <path
        d="M3 20 Q20 4 37 20 Q20 36 3 20 Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...fill('snow'), ...stroke('ink') }}
      />
      <circle cx="20" cy="20" r="7" style={fill('magic')} />
      <circle cx="20" cy="20" r="3" style={fill('ink')} />
      <circle cx="22.4" cy="17.4" r="1.6" style={fill('snow')} />
    </svg>
  );
}

export function StarShape({ className, ...rest }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} {...rest}>
      <path
        d="M12 1.5 L14.8 8.6 L22.4 9.2 L16.6 14.1 L18.4 21.5 L12 17.5 L5.6 21.5 L7.4 14.1 L1.6 9.2 L9.2 8.6 Z"
        strokeWidth="1.2"
        strokeLinejoin="round"
        style={{ ...fill('star'), ...stroke('gold-deep') }}
      />
    </svg>
  );
}

/** Loudspeaker; with sound waves when `waves` is true, with a slash when it is false (shape, not only color). */
export function SpeakerIcon({ waves = true, ...rest }: IconProps & { waves?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" data-icon={waves ? 'speaker' : 'speaker-off'} {...rest}>
      <path
        d="M6 15 H12 L21 7 V33 L12 25 H6 Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ ...fill('gold'), ...stroke('ink') }}
      />
      {waves ? (
        <g fill="none" strokeWidth="3" strokeLinecap="round" style={stroke('ink')}>
          <path d="M26 14 Q30 20 26 26" />
          <path d="M30 9 Q38 20 30 31" />
        </g>
      ) : (
        <path d="M27 14 L37 26 M37 14 L27 26" fill="none" strokeWidth="3.5" strokeLinecap="round" style={stroke('ink')} />
      )}
    </svg>
  );
}
