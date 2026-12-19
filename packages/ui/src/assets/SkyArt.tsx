import { fill } from '../cn';

/** Small deterministic generator, so the sky is identical on every render. */
function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const random = lcg(2024);
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: Math.round(random() * 1200),
  y: Math.round(random() * 520),
  r: 1.5 + random() * 2.5,
  delay: (i % 7) * 0.6,
}));

function Island({ x, y, scale, delay }: { x: number; y: number; scale: number; delay: number }) {
  return (
    <g data-decoration="island" transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="nubo-drift" style={{ animationDelay: `${delay}s` }}>
        <path d="M-90 0 Q-70 70 -20 96 Q0 108 20 96 Q70 70 90 0 Z" style={fill('ink-soft')} />
        <path d="M-40 40 Q-20 70 0 86 Q-10 60 -40 40 Z" opacity="0.5" style={fill('ink')} />
        <ellipse cx="0" cy="0" rx="96" ry="22" style={fill('success')} />
        <ellipse cx="-10" cy="-6" rx="70" ry="12" opacity="0.5" style={fill('star')} />
        <rect x="38" y="-48" width="7" height="34" rx="3" style={fill('ink-soft')} />
        <circle cx="41" cy="-60" r="22" style={fill('dusk-3')} />
        <circle cx="30" cy="-52" r="14" style={fill('dusk-3')} />
        <circle cx="-44" cy="-14" r="8" style={fill('gold')} />
        <circle cx="-28" cy="-10" r="6" style={fill('snow')} />
      </g>
    </g>
  );
}

function Cloud({ x, y, scale, opacity = 0.9 }: { x: number; y: number; scale: number; opacity?: number }) {
  return (
    <g data-decoration="cloud" transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} style={fill('snow')}>
      <ellipse cx="0" cy="0" rx="90" ry="26" />
      <circle cx="-30" cy="-18" r="28" />
      <circle cx="18" cy="-26" r="34" />
      <circle cx="56" cy="-12" r="24" />
    </g>
  );
}

/** Gradient and tiny stars. Full screen; stars are too small to disturb any content. */
export function SkyArt() {
  return (
    <>
      <defs>
        <linearGradient id="nubo-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-dusk-1)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--color-dusk-2)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-dusk-3)' }} />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#nubo-sky)" />
      <g>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            className="nubo-twinkle"
            style={{ ...fill('star'), animationDelay: `${s.delay}s` }}
          />
        ))}
      </g>
    </>
  );
}

/**
 * Floating islands and clouds. They live in a reserved band at the bottom of the screen (the safe
 * zone below all content), so they never sit behind the header, prompt, options or mascot.
 * Every decoration carries data-decoration so tests can check it against the content.
 */
export function HorizonArt() {
  return (
    <>
      <Island x={190} y={104} scale={0.55} delay={0} />
      <Island x={1010} y={96} scale={0.45} delay={2} />
      <Cloud x={90} y={232} scale={1.1} />
      <Cloud x={420} y={248} scale={1.3} opacity={0.95} />
      <Cloud x={760} y={240} scale={1.0} />
      <Cloud x={1110} y={236} scale={1.2} />
    </>
  );
}
