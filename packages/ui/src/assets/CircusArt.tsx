import { fill, stroke } from '../cn';
import { ArtPart, circlePath, ellipsePath } from './art';

/** Point of a quadratic curve, to hang pennants and bulbs along a garland. */
function along(p0: [number, number], c: [number, number], p1: [number, number], t: number): [number, number] {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
}

const APEX: [number, number] = [600, -70];
const WEDGES = 18;
const WEDGE_DEG = 9;

/** The canvas of the big top: wedges that open from the top, alternating red and cream. */
function Canvas() {
  const radius = 2400;
  const point = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(APEX[0] + radius * Math.sin(a)).toFixed(1)} ${(APEX[1] + radius * Math.cos(a)).toFixed(1)}`;
  };
  const first = -(WEDGES / 2) * WEDGE_DEG;
  return (
    <g data-part="canvas">
      {Array.from({ length: WEDGES }, (_, i) => {
        const a0 = first + i * WEDGE_DEG;
        return (
          <path
            key={i}
            d={`M${APEX[0]} ${APEX[1]} L${point(a0)} L${point(a0 + WEDGE_DEG)} Z`}
            style={fill(i % 2 ? 'circus-cream' : 'circus-berry')}
          />
        );
      })}
    </g>
  );
}

const PENNANT_COLORS = ['star', 'dusk-3', 'magic', 'snow', 'gold'] as const;

/** A swag of rope with little rounded pennants hanging from it. */
function Garland({ p0, c, p1, count, size = 1 }: { p0: [number, number]; c: [number, number]; p1: [number, number]; count: number; size?: number }) {
  const rope = `M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`;
  return (
    <g data-part="garland">
      <path d={rope} fill="none" strokeWidth="5" style={stroke('ink')} />
      <path d={rope} fill="none" strokeWidth="2.4" style={stroke('gold')} />
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = along(p0, c, p1, (i + 0.5) / count);
        const w = 20 * size;
        const h = 42 * size;
        return (
          <path
            key={i}
            d={`M${x - w} ${y - 1} Q${x} ${y + 5 * size} ${x + w} ${y - 1} L${x + 3 * size} ${y + h} Q${x} ${y + h + 5 * size} ${x - 3 * size} ${y + h} Z`}
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ ...fill(PENNANT_COLORS[i % PENNANT_COLORS.length]!), ...stroke('ink') }}
          />
        );
      })}
    </g>
  );
}

/** A string of warm fair lights. They glow slowly (opacity only). */
function Lights({ p0, c, p1, count }: { p0: [number, number]; c: [number, number]; p1: [number, number]; count: number }) {
  const wire = `M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`;
  return (
    <g data-part="lights">
      <path d={wire} fill="none" strokeWidth="2.6" style={stroke('ink')} />
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = along(p0, c, p1, (i + 0.5) / count);
        return (
          <g key={i} className="nubo-twinkle" style={{ animationDelay: `${(i % 5) * 0.7}s` }}>
            <circle cx={x} cy={y + 12} r="17" opacity="0.32" style={fill('star')} />
            <circle cx={x} cy={y + 12} r="8" strokeWidth="1.6" style={{ ...fill('star'), ...stroke('ink') }} />
            <circle cx={x - 2.4} cy={y + 9.6} r="2.4" opacity="0.9" style={fill('snow')} />
          </g>
        );
      })}
    </g>
  );
}

/**
 * The big top, full screen: striped canvas shaded like the inside of a tent, the gold crown at the
 * apex, two garlands of pennants and a string of warm lights. Everything is original and sits
 * behind the content, which always rests on its own cards.
 */
export function CircusArt() {
  return (
    <>
      <defs>
        <linearGradient id="nubo-tent-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0.72 }} />
          <stop offset="0.5" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0.34 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0.12 }} />
        </linearGradient>
        <radialGradient id="nubo-tent-glow" cx="0.5" cy="0.62" r="0.62">
          <stop offset="0" style={{ stopColor: 'var(--color-star)', stopOpacity: 0.34 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-star)', stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="nubo-tent-vignette" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: 'var(--color-ink)', stopOpacity: 0.5 }} />
        </radialGradient>
      </defs>
      <rect width="1200" height="800" style={fill('dusk-1')} />
      <Canvas />
      <rect width="1200" height="800" fill="url(#nubo-tent-glow)" />
      <rect width="1200" height="800" fill="url(#nubo-tent-shade)" />
      <rect width="1200" height="800" fill="url(#nubo-tent-vignette)" />
      {/* the crown at the apex: a gold ring and a little tassel */}
      <g data-part="crown">
        <ArtPart d={circlePath(600, 30, 26)} color="gold" light={[ellipsePath(591, 20, 12, 6)]} shade={[ellipsePath(610, 46, 26, 10)]} outline={3} />
        <path d="M600 14 L604 26 L616 28 L607 36 L610 47 L600 41 L590 47 L593 36 L584 28 L596 26 Z" strokeWidth="2" strokeLinejoin="round" style={{ ...fill('star'), ...stroke('ink') }} />
      </g>
      <Garland p0={[-30, 96]} c={[600, 250]} p1={[1230, 96]} count={15} />
      <Lights p0={[-30, 214]} c={[600, 340]} p1={[1230, 214]} count={14} />
    </>
  );
}

/** Stripes of the barrier and the rim of the ring, as vertical bands that are clipped to their shape. */
function stripes(x0: number, x1: number, y0: number, y1: number, width: number, red: string, cream: string) {
  const out = [];
  let i = 0;
  for (let x = x0; x < x1; x += width, i++) {
    out.push(<rect key={x} x={x} y={y0} width={width} height={y1 - y0} style={fill(i % 2 ? cream : red)} />);
  }
  return out;
}

/** Position of the companion ballerina: her feet stand on the sand at the center of the ring. */
export const BALLERINA_SPOT = { x: 519, y: 8, width: 162, height: 243 } as const;

const RIM = ellipsePath(600, 244, 270, 27);
const SAND = ellipsePath(600, 242, 246, 21);

/** A round podium with a gold band and a star, to the side of the ring. */
function Podium({ x }: { x: number }) {
  return (
    <g data-decoration="podium" transform={`translate(${x} 0)`}>
      <ArtPart d="M-46 204 L-44 232 Q0 246 44 232 L46 204 Z" color="magic" shade={['M12 196 H50 V246 H12 Z']} shadeOpacity={0.26} light={['M-40 206 H-26 V232 H-40 Z']} lightOpacity={0.3} outline={2}>
        <rect x="-50" y="214" width="100" height="7" style={fill('gold')} />
      </ArtPart>
      <ArtPart d={ellipsePath(0, 204, 46, 11)} color="dusk-3" light={[ellipsePath(-12, 201, 20, 3.4)]} shade={[ellipsePath(14, 208, 40, 7)]} outline={2} />
      <polygon points="0,-7 2.2,-2.2 7.4,-2.2 3.2,1 4.8,6.4 0,3.4 -4.8,6.4 -3.2,1 -7.4,-2.2 -2.2,-2.2" transform="translate(0 226)" strokeWidth="1.2" strokeLinejoin="round" style={{ ...fill('star'), ...stroke('ink') }} />
    </g>
  );
}

/**
 * The reserved band at the bottom of the screen (the safe zone below all content): the arena floor
 * with a striped barrier, two podiums and the round ring where the ballerina dances. The floor and
 * the barrier reach far beyond the viewBox so they fill any width. Every decoration carries
 * data-decoration so tests can check it against the content.
 */
export function HorizonArt() {
  return (
    <>
      {/* arena floor and striped barrier, wider than any screen */}
      <rect x="-4000" y="216" width="9200" height="100" style={fill('gold-deep')} />
      <rect x="-4000" y="216" width="9200" height="100" opacity="0.4" style={fill('ink')} />
      <g data-decoration="barrier">
        <clipPath id="nubo-barrier-clip">
          <rect x="-4000" y="186" width="9200" height="34" rx="10" />
        </clipPath>
        <g clipPath="url(#nubo-barrier-clip)">{stripes(-4000, 5200, 186, 220, 60, 'circus-berry', 'circus-cream')}</g>
        <rect x="-4000" y="186" width="9200" height="34" fill="none" strokeWidth="2.4" style={stroke('ink')} />
        <rect x="-4000" y="186" width="9200" height="9" opacity="0.5" style={fill('snow')} />
        <rect x="-4000" y="212" width="9200" height="8" opacity="0.28" style={fill('ink')} />
      </g>
      <Podium x={236} />
      <Podium x={964} />
      {/* the ring: striped rim, sand, soft shadow of the dancer */}
      <g data-decoration="ring">
        <ellipse cx="600" cy="254" rx="276" ry="25" opacity="0.5" style={fill('ink')} />
        <clipPath id="nubo-ring-clip">
          <path d={RIM} />
        </clipPath>
        <path d={RIM} style={fill('circus-cream')} />
        <g clipPath="url(#nubo-ring-clip)">{stripes(300, 900, 210, 280, 30, 'circus-berry', 'circus-cream')}</g>
        <path d={RIM} fill="none" strokeWidth="2.4" style={stroke('ink')} />
        <path d={SAND} style={fill('parchment')} />
        <clipPath id="nubo-sand-clip">
          <path d={SAND} />
        </clipPath>
        <g clipPath="url(#nubo-sand-clip)">
          <ellipse cx="640" cy="252" rx="250" ry="16" opacity="0.2" style={fill('gold-deep')} />
          <ellipse cx="560" cy="234" rx="150" ry="5" opacity="0.7" style={fill('snow')} />
        </g>
        <path d={SAND} fill="none" strokeWidth="2" opacity="0.7" style={stroke('ink')} />
        <ellipse cx="600" cy="244" rx="64" ry="8" opacity="0.28" style={fill('ink')} />
        {[-150, -96, 96, 150].map((dx, i) => (
          <g key={dx}>
            <circle cx={600 + dx} cy={244 + (i % 2) * 3} r="3.2" style={fill(i % 2 ? 'dusk-3' : 'star')} />
            <circle cx={600 + dx} cy={244 + (i % 2) * 3} r="1.2" style={fill('snow')} />
          </g>
        ))}
      </g>
    </>
  );
}
