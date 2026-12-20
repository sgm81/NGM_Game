import { fill, stroke } from '../cn';

export type MascotState = 'greet' | 'wait' | 'celebrate' | 'encourage' | 'rest';

const STAR_POINTS = '0,-9 2.6,-2.8 9,-2.8 3.8,1.2 5.7,8 0,4 -5.7,8 -3.8,1.2 -9,-2.8 -2.6,-2.8';

function Star({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <polygon
      points={STAR_POINTS}
      transform={`translate(${x} ${y}) scale(${scale})`}
      strokeWidth="1.4"
      strokeLinejoin="round"
      style={{ ...fill('star'), ...stroke('ink-soft') }}
    />
  );
}

const eye = (cx: number) => (
  <g key={cx}>
    <ellipse cx={cx} cy="108" rx="7.6" ry="9.6" style={fill('ink')} />
    <circle cx={cx + 2.4} cy="104" r="3" style={fill('snow')} />
    <circle cx={cx - 2.4} cy="112.4" r="1.4" style={fill('snow')} opacity="0.85" />
  </g>
);

const happyEye = (cx: number) => (
  <path
    key={cx}
    d={`M${cx - 8} 110 Q${cx} 98 ${cx + 8} 110`}
    fill="none"
    strokeWidth="4.5"
    strokeLinecap="round"
    style={stroke('ink')}
  />
);

const closedEye = (cx: number) => (
  <path
    key={cx}
    d={`M${cx - 8} 106 Q${cx} 114 ${cx + 8} 106`}
    fill="none"
    strokeWidth="4"
    strokeLinecap="round"
    style={stroke('ink')}
  />
);

const smile = (d: string) => (
  <path d={d} fill="none" strokeWidth="4" strokeLinecap="round" style={stroke('ink')} />
);

function Face({ state }: { state: MascotState }) {
  switch (state) {
    case 'greet':
      return (
        <g data-part="face">
          {[78, 122].map(eye)}
          {smile('M88 126 Q100 138 112 126')}
        </g>
      );
    case 'wait':
      return (
        <g data-part="face">
          {[78, 122].map(eye)}
          {smile('M91 128 Q100 133 109 128')}
        </g>
      );
    case 'celebrate':
      return (
        <g data-part="face">
          {[78, 122].map(happyEye)}
          <path d="M86 122 Q100 148 114 122 Z" style={fill('ink')} />
          <path d="M93 134 Q100 140 107 134 Q100 130 93 134 Z" style={fill('dusk-3')} />
        </g>
      );
    case 'encourage':
      return (
        <g data-part="face">
          {[78, 122].map(eye)}
          <path d="M68 97 L88 90 M132 97 L112 90" strokeWidth="3.5" strokeLinecap="round" style={stroke('ink-soft')} />
          {smile('M88 126 Q100 137 112 126')}
        </g>
      );
    case 'rest':
      return (
        <g data-part="face">
          {[78, 122].map(closedEye)}
          {smile('M94 128 Q100 132 106 128')}
        </g>
      );
  }
}

function Extras({ state }: { state: MascotState }) {
  switch (state) {
    case 'greet':
      return (
        <g data-part="arm" className="nubo-wave">
          <circle cx="24" cy="92" r="13" style={fill('snow')} />
          <circle cx="18" cy="82" r="9" style={fill('snow')} />
        </g>
      );
    case 'celebrate':
      return (
        <g data-part="stars">
          <Star x={26} y={44} scale={1.2} />
          <Star x={176} y={52} scale={1} />
          <Star x={166} y={150} scale={0.8} />
          <Star x={34} y={150} scale={0.7} />
        </g>
      );
    case 'encourage':
      return (
        <path
          data-part="heart"
          d="M168 60 C168 52 158 50 158 58 C158 50 148 52 148 60 C148 68 158 74 158 78 C158 74 168 68 168 60 Z"
          style={fill('dusk-3')}
        />
      );
    case 'rest':
      return (
        <g data-part="zzz">
          <Star x={158} y={52} scale={0.9} />
          <Star x={176} y={34} scale={0.6} />
        </g>
      );
    default:
      return null;
  }
}

/** Body of Nubo, the little magic cloud. All colors come from design tokens. */
export function MascotArt({ state }: { state: MascotState }) {
  const body = (
    <>
      <circle cx="100" cy="112" r="56" />
      <circle cx="56" cy="124" r="34" />
      <circle cx="144" cy="124" r="34" />
      <circle cx="72" cy="86" r="32" />
      <circle cx="128" cy="86" r="32" />
      <circle cx="100" cy="74" r="30" />
    </>
  );
  return (
    <g data-state-art={state}>
      <Extras state={state} />
      <g data-part="body" className={state === 'encourage' ? 'nubo-tilt' : undefined}>
        <clipPath id="nubo-mascot-body">{body}</clipPath>
        {/* soft magic halo, then the uniform outline, then the cloud itself */}
        <g strokeWidth="13" strokeLinejoin="round" style={{ ...stroke('magic'), ...fill('magic') }}>
          {body}
        </g>
        <g strokeWidth="5" strokeLinejoin="round" style={{ ...stroke('ink-soft'), ...fill('ink-soft') }}>
          {body}
        </g>
        <g style={fill('parchment')}>{body}</g>
        {/* shadow under the cloud and on its right side, highlights on the left */}
        <g clipPath="url(#nubo-mascot-body)">
          <ellipse cx="100" cy="186" rx="104" ry="40" opacity="0.9" style={fill('mist')} />
          <ellipse cx="172" cy="120" rx="34" ry="64" opacity="0.55" style={fill('mist')} />
          <ellipse cx="62" cy="72" rx="26" ry="11" transform="rotate(-28 62 72)" opacity="0.95" style={fill('snow')} />
          <ellipse cx="40" cy="112" rx="9" ry="14" opacity="0.8" style={fill('snow')} />
          <ellipse cx="116" cy="46" rx="12" ry="5" transform="rotate(-18 116 46)" opacity="0.8" style={fill('snow')} />
        </g>
        <ellipse cx="62" cy="124" rx="11" ry="7" opacity="0.85" style={fill('dusk-3')} />
        <ellipse cx="138" cy="124" rx="11" ry="7" opacity="0.85" style={fill('dusk-3')} />
        <Star x={100} y={62} scale={1.25} />
        <Face state={state} />
      </g>
    </g>
  );
}
