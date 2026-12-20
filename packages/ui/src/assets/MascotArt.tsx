import { fill, stroke } from '../cn';
import { ArtPart, ellipsePath } from './art';
import { NUBO_BOW_BASE, NUBO_BOW_COLORS, NuboCrown, useOutfit } from './outfit';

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
    case 'celebrate':
      return (
        <g data-part="stars">
          <Star x={14} y={30} scale={1.2} />
          <Star x={188} y={36} scale={1} />
          <Star x={186} y={150} scale={0.8} />
          <Star x={14} y={150} scale={0.7} />
        </g>
      );
    case 'encourage':
      return (
        <path
          data-part="heart"
          transform="translate(26 -26)"
          d="M168 60 C168 52 158 50 158 58 C158 50 148 52 148 60 C148 68 158 74 158 78 C158 74 168 68 168 60 Z"
          style={fill('dusk-3')}
        />
      );
    case 'rest':
      return (
        <g data-part="zzz">
          <Star x={176} y={46} scale={0.9} />
          <Star x={190} y={26} scale={0.6} />
        </g>
      );
    default:
      return null;
  }
}

/** An arm of the cloud: a soft puffy limb with a round hand, outlined like the body. */
function CloudArm({ d, hand, wave }: { d: string; hand: [number, number]; wave?: boolean }) {
  return (
    <g data-part="arm" className={wave ? 'nubo-wave' : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth="19" style={stroke('ink-soft')} />
      <path d={d} strokeWidth="12.5" style={stroke('parchment')} />
      <path d={d} strokeWidth="3" opacity="0.55" transform="translate(-2.5 -2.5)" style={stroke('snow')} />
      <circle cx={hand[0]} cy={hand[1]} r="9.6" strokeWidth="3" style={{ ...fill('parchment'), ...stroke('ink-soft') }} />
      <circle cx={hand[0] - 3} cy={hand[1] - 3} r="2.6" opacity="0.9" stroke="none" style={fill('snow')} />
    </g>
  );
}

/** The ballet pose of each state: where the two arms go. */
function Arms({ state }: { state: MascotState }) {
  switch (state) {
    case 'greet':
      return (
        <>
          <CloudArm d="M48 116 C34 108 26 96 24 80" hand={[24, 80]} wave />
          <CloudArm d="M152 118 C170 134 164 150 146 150" hand={[146, 150]} />
        </>
      );
    case 'celebrate':
      return (
        <>
          <CloudArm d="M46 108 C14 100 12 48 82 24" hand={[84, 24]} />
          <CloudArm d="M154 108 C186 100 188 48 118 24" hand={[116, 24]} />
        </>
      );
    case 'encourage':
      return (
        <>
          <CloudArm d="M48 118 C30 134 36 150 54 150" hand={[54, 150]} />
          <CloudArm d="M152 114 C168 112 182 106 192 92" hand={[192, 92]} />
        </>
      );
    case 'rest':
      return (
        <>
          <CloudArm d="M50 124 C60 148 88 156 112 150" hand={[112, 150]} />
          <CloudArm d="M150 124 C140 148 112 160 90 154" hand={[90, 154]} />
        </>
      );
    case 'wait':
      return (
        <>
          <CloudArm d="M48 120 C36 142 56 160 84 156" hand={[84, 156]} />
          <CloudArm d="M152 120 C164 142 144 160 116 156" hand={[116, 156]} />
        </>
      );
  }
}

/** Little ballet slippers peeking out under the tutu. */
function Slippers({ state }: { state: MascotState }) {
  const lift = state === 'celebrate' ? -4 : 0;
  return (
    <g data-part="slippers" transform={`translate(0 ${lift})`}>
      {[84, 116].map((x) => (
        <ArtPart
          key={x}
          d={ellipsePath(x, 188, 11, 6.6)}
          color="dusk-3"
          light={[ellipsePath(x - 3, 185.6, 5, 2)]}
          shade={[ellipsePath(x + 3, 192, 12, 4)]}
          outline={2.6}
          outlineColor="ink-soft"
        />
      ))}
    </g>
  );
}

/** The tutu: a magic back layer, a pink front layer with ruffled hem and a gold waistband. */
function Tutu({ state }: { state: MascotState }) {
  const flare = state === 'celebrate' ? 'translate(-9 -4) scale(1.09 1.02)' : state === 'rest' ? 'translate(5 12) scale(0.95 0.94)' : undefined;
  return (
    <g data-part="tutu" transform={flare}>
      <ArtPart
        d="M32 150 Q18 170 36 178 Q52 186 66 178 Q82 190 100 181 Q118 190 134 178 Q150 186 164 178 Q182 170 168 150 Z"
        color="magic"
        shade={['M120 140 H190 V200 H120 Z']}
        shadeOpacity={0.22}
        outline={3}
        outlineColor="ink-soft"
      />
      <ArtPart
        d="M52 143 Q100 132 148 143 C166 158 172 168 160 174 Q148 182 134 175 Q118 184 100 177 Q82 184 66 175 Q52 182 40 174 C28 168 34 158 52 143 Z"
        color="dusk-3"
        shade={['M118 130 H186 V190 H118 Z', ellipsePath(100, 182, 70, 7)]}
        shadeOpacity={0.2}
        light={[ellipsePath(70, 154, 24, 6)]}
        outline={3}
        outlineColor="ink-soft"
      />
      <path d="M64 152 Q74 168 70 176 M100 146 Q100 164 100 177 M136 152 Q126 168 130 176" fill="none" strokeWidth="1.8" opacity="0.4" strokeLinecap="round" style={stroke('ink-soft')} />
      <path d="M54 143 Q100 133 146 143" fill="none" strokeWidth="9" strokeLinecap="round" style={stroke('ink-soft')} />
      <path d="M54 143 Q100 133 146 143" fill="none" strokeWidth="4.6" strokeLinecap="round" style={stroke('gold')} />
    </g>
  );
}

/** A ballet bow tied on the top of the cloud, like a dancer's hair ribbon. */
function Bow() {
  const outfit = useOutfit();
  const color = NUBO_BOW_COLORS[outfit.bow ?? ''] ?? NUBO_BOW_BASE;
  const loop = 'M0 0 C-8 -17 -30 -15 -28 1 C-26 14 -9 12 0 0 Z';
  return (
    <g data-part="bow" transform="translate(140 52) rotate(14)">
      <g strokeWidth="3" strokeLinejoin="round" style={{ ...fill(color), ...stroke('ink-soft') }}>
        <path d={loop} />
        <path d={loop} transform="scale(-1 1)" />
      </g>
      <path d="M-6 -2 Q-18 -6 -22 2 M6 -2 Q18 -6 22 2" fill="none" strokeWidth="2" opacity="0.5" strokeLinecap="round" style={stroke('snow')} />
      <circle r="6" strokeWidth="3" style={{ ...fill(color === 'gold' ? 'star' : 'gold'), ...stroke('ink-soft') }} />
    </g>
  );
}

/** What Nubo wears on top of the cloud, behind the arms so the celebration pose is never hidden. */
function Crown() {
  return <NuboCrown id={useOutfit().crown} />;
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
        <Slippers state={state} />
        <Tutu state={state} />
        <Crown />
        <Arms state={state} />
        <Bow />
        <Star x={100} y={62} scale={1.25} />
        <Face state={state} />
      </g>
    </g>
  );
}
