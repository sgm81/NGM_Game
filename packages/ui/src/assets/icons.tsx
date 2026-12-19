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
