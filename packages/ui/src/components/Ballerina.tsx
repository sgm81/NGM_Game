import type { SVGProps } from 'react';
import { cn } from '../cn';
import { BallerinaArt, type BallerinaState } from '../assets/BallerinaArt';

export type { BallerinaState };

export interface BallerinaProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox'> {
  state: BallerinaState;
}

/**
 * The companion ballerina, an original character of Nubo. She is an svg of her own (100×150), so
 * she can be the root of a drawing or sit inside the horizon with x, y, width and height.
 * Decorative: hidden from screen readers and never captures the pointer.
 */
export function Ballerina({ state, className, ...rest }: BallerinaProps) {
  return (
    <svg
      viewBox="0 0 100 150"
      aria-hidden="true"
      focusable="false"
      role="presentation"
      data-decoration="ballerina"
      data-ballerina={state}
      pointerEvents="none"
      overflow="visible"
      className={cn('nubo-ballerina', className)}
      {...rest}
    >
      <BallerinaArt state={state} />
    </svg>
  );
}
