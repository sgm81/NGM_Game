import type { ReactNode } from 'react';
import { fill, stroke } from '../cn';

/**
 * Shared rules for every drawing of Nubo (design D4): a uniform ink outline, a base color, one
 * shadow and one highlight in tones of the palette, and rounded shapes. Colors are always tokens.
 */
export const OUTLINE = 0.85;

/** Path of a circle, so that circles can be clip shapes and outlines like any other shape. */
export const circlePath = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Path of an axis-aligned ellipse. */
export const ellipsePath = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

export interface ArtPartProps {
  /** Outline of the part, as an SVG path. Shadow and highlight never leave it. */
  d: string;
  /** Token of the base color. */
  color: string;
  /** Shapes painted over the base in a darker tone, clipped to the part. */
  shade?: readonly string[];
  /** Shapes painted over the base in a light tone, clipped to the part. */
  light?: readonly string[];
  /** Opacity of the shadow and the highlight. */
  shadeOpacity?: number;
  lightOpacity?: number;
  /** Token of the shadow tone (ink by default). */
  shadeColor?: string;
  /** Outline width; the default is the same for every drawing. */
  outline?: number;
  /** Token of the outline (ink by default). */
  outlineColor?: string;
  children?: ReactNode;
  opacity?: number;
}

/**
 * Id of a clip path, made from the outline itself: the same render always gives the same markup,
 * and two parts with the same outline share the same clip (it is drawn in the user space of
 * whatever references it, so that is exactly what each one needs).
 */
function clipId(d: string): string {
  let hash = 5381;
  for (let i = 0; i < d.length; i++) hash = (Math.imul(hash, 33) ^ d.charCodeAt(i)) >>> 0;
  return `nubo-clip-${hash.toString(36)}`;
}

/** One part of a drawing: base + shadow + highlight, closed by the uniform outline. */
export function ArtPart({
  d,
  color,
  shade = [],
  light = [],
  shadeOpacity = 0.22,
  lightOpacity = 0.7,
  shadeColor = 'ink',
  outline = OUTLINE,
  outlineColor = 'ink',
  opacity,
  children,
}: ArtPartProps) {
  const id = clipId(d);
  const clipped = shade.length > 0 || light.length > 0 || children;
  return (
    <g opacity={opacity}>
      {clipped && (
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      )}
      <path d={d} style={fill(color)} />
      {clipped && (
        <g clipPath={`url(#${id})`}>
          {shade.map((s, i) => (
            <path key={`s${i}`} d={s} style={fill(shadeColor)} opacity={shadeOpacity} fillRule="evenodd" />
          ))}
          {light.map((s, i) => (
            <path key={`l${i}`} d={s} style={fill('snow')} opacity={lightOpacity} fillRule="evenodd" />
          ))}
          {children}
        </g>
      )}
      <path
        d={d}
        fill="none"
        style={stroke(outlineColor)}
        strokeWidth={outline}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A stroked line with the same ink outline around it: used for arms, legs and ribbons. */
export function ArtLine({
  d,
  color,
  width,
  outline = OUTLINE,
  opacity,
}: {
  d: string;
  color: string;
  width: number;
  outline?: number;
  opacity?: number;
}) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={opacity}>
      <path d={d} strokeWidth={width + outline * 2} style={stroke('ink')} />
      <path d={d} strokeWidth={width} style={stroke(color)} />
    </g>
  );
}

/** A thin unfilled detail line, in a token. */
export function ArtDetail({ d, color = 'ink', width = 0.55, opacity }: { d: string; color?: string; width?: number; opacity?: number }) {
  return (
    <path d={d} fill="none" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={stroke(color)} opacity={opacity} />
  );
}

/** A little four-pointed sparkle at a position. */
export function Glint({ x, y, size = 1, color = 'snow' }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <path
      d="M0 -2.2 Q0.35 -0.35 2.2 0 Q0.35 0.35 0 2.2 Q-0.35 0.35 -2.2 0 Q-0.35 -0.35 0 -2.2Z"
      transform={`translate(${x} ${y}) scale(${size})`}
      style={fill(color)}
    />
  );
}
