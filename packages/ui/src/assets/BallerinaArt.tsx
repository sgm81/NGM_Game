import { motion, useReducedMotion, type TargetAndTransition, type Transition } from 'motion/react';
import type { ReactNode } from 'react';
import { fill, stroke } from '../cn';
import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath } from './art';
import { HairAccessory, SLIPPER_BASE, SLIPPER_COLORS, TUTU_BASE, TUTU_COLORS, useOutfit } from './outfit';

export type BallerinaState = 'idle' | 'greet' | 'pirouette' | 'encourage' | 'rest' | 'celebrate';

/** Width of the outline of the companion, in her own drawing units (the drawing is 100×150). */
const O = 1.8;

/** Pirouette and curtsy last under the 1500 ms limit of the feedback animations. */
export const BALLERINA_ANIMATION_MS = { pirouette: 900, encourage: 800 } as const;

type Arm = 'low' | 'wave' | 'oval' | 'out' | 'up';
type Face = 'open' | 'happy' | 'soft' | 'asleep';

const ARMS: Record<Arm, { left: string; right: string }> = {
  low: { left: 'M39 69 C31 80 31 91 39 98', right: 'M61 69 C69 80 69 91 61 98' },
  wave: { left: 'M39 69 C31 80 31 91 39 98', right: 'M61 68 C73 62 80 50 78 36' },
  oval: { left: 'M39 69 C14 68 14 22 44 9', right: 'M61 69 C86 68 86 22 56 9' },
  out: { left: 'M39 69 C26 72 16 80 8 88', right: 'M61 69 C74 72 84 80 92 88' },
  up: { left: 'M39 69 C26 58 20 42 17 24', right: 'M61 69 C74 58 80 42 83 24' },
};

/** Where each hand ends, to draw it. */
const HANDS: Record<Arm, { left: [number, number]; right: [number, number] }> = {
  low: { left: [39, 98], right: [61, 98] },
  wave: { left: [39, 98], right: [78, 36] },
  oval: { left: [44, 9], right: [56, 9] },
  out: { left: [8, 88], right: [92, 88] },
  up: { left: [17, 24], right: [83, 24] },
};

function Arms({ arm, waveRight }: { arm: Arm; waveRight?: boolean }) {
  const hand = ([x, y]: [number, number]) => <ArtPart d={circlePath(x, y, 3.4)} color="parchment" outline={O * 0.8} />;
  const right = (
    <>
      <ArtLine d={ARMS[arm].right} color="parchment" width={4.6} outline={O} />
      {hand(HANDS[arm].right)}
    </>
  );
  return (
    <g data-part="arms">
      <ArtLine d={ARMS[arm].left} color="parchment" width={4.6} outline={O} />
      {hand(HANDS[arm].left)}
      {waveRight ? (
        <motion.g
          data-part="wave"
          style={{ originX: 0, originY: 1 }}
          animate={{ rotate: [-8, 12, -8] }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
        >
          {right}
        </motion.g>
      ) : (
        right
      )}
    </g>
  );
}

function Head({ face, tilt = 0 }: { face: Face; tilt?: number }) {
  const outfit = useOutfit();
  return (
    <g data-part="head" transform={tilt ? `rotate(${tilt} 50 56)` : undefined}>
      {/* neck */}
      <ArtPart d="M45 52 H55 V62 Q50 65 45 62 Z" color="parchment" shade={['M52 50 H58 V66 H52 Z']} shadeOpacity={0.16} outline={O * 0.8} />
      {/* bun and the ribbon around it */}
      <ArtPart d={circlePath(50, 20, 8.5)} color="gold-deep" light={[circlePath(47, 17, 3)]} lightOpacity={0.35} outline={O} />
      <ArtLine d="M42 25.6 Q50 30 58 25.6" color="dusk-3" width={3} outline={O * 0.7} />
      <ArtPart d={circlePath(50, 27.2, 2.4)} color="star" outline={O * 0.6} />
      {/* face */}
      <ArtPart
        d={circlePath(50, 41, 16)}
        color="parchment"
        shade={[ellipsePath(62, 46, 9, 18)]}
        shadeOpacity={0.12}
        light={[ellipsePath(41, 30, 5, 2.5)]}
        lightOpacity={0.6}
        outline={O}
      />
      {/* hair over the forehead */}
      <path d="M34.4 38 Q36 25 50 25 Q64 25 65.6 38 Q58 31 50 32 Q42 31 34.4 38 Z" style={fill('gold-deep')} />
      <path d="M34.4 38 Q36 25 50 25 Q64 25 65.6 38" fill="none" style={stroke('ink')} strokeWidth={O} strokeLinecap="round" />
      <path d="M39 29 Q44 26 49 26.5" fill="none" style={stroke('gold')} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <HairAccessory id={outfit.hair} />
      {face === 'open' || face === 'soft' ? (
        <>
          <ellipse cx="43" cy="42" rx="2.7" ry="3.5" style={fill('ink')} />
          <ellipse cx="57" cy="42" rx="2.7" ry="3.5" style={fill('ink')} />
          <circle cx="44" cy="40.6" r="1" style={fill('snow')} />
          <circle cx="58" cy="40.6" r="1" style={fill('snow')} />
          {face === 'soft' && <ArtDetail d="M39 36 L46 37.6 M61 36 L54 37.6" color="ink-soft" width={1.3} />}
        </>
      ) : (
        <>
          <ArtDetail
            d={face === 'happy' ? 'M39.6 43 Q43 37.6 46.4 43 M53.6 43 Q57 37.6 60.4 43' : 'M39.6 41.5 Q43 45.5 46.4 41.5 M53.6 41.5 Q57 45.5 60.4 41.5'}
            color="ink"
            width={1.8}
          />
        </>
      )}
      <circle cx="37" cy="47" r="3.2" style={fill('dusk-3')} opacity="0.85" />
      <circle cx="63" cy="47" r="3.2" style={fill('dusk-3')} opacity="0.85" />
      {face === 'happy' ? (
        <path d="M44.6 48.6 Q50 56 55.4 48.6 Z" style={fill('ink')} strokeLinejoin="round" />
      ) : (
        <ArtDetail d={face === 'asleep' ? 'M46 50 Q50 52.6 54 50' : 'M45 49 Q50 54 55 49'} color="ink" width={1.7} />
      )}
    </g>
  );
}

function Legs() {
  const slipper = SLIPPER_COLORS[useOutfit().slippers ?? ''] ?? SLIPPER_BASE;
  return (
    <g data-part="legs">
      <ArtLine d="M43 108 L42.5 140" color="parchment" width={5.2} outline={O} />
      <ArtLine d="M57 108 L57.5 140" color="parchment" width={5.2} outline={O} />
      {/* ballet slippers with a ribbon around the ankle */}
      <ArtPart d="M36 139 Q43 136 47.6 139.6 Q50 144 46 147 H35.6 Q33.6 143.6 36 139 Z" color={slipper} shade={['M30 144.4 H52 V150 H30 Z']} shadeOpacity={0.2} light={[ellipsePath(40, 140.4, 3, 1.3)]} outline={O} />
      <ArtPart d="M64 139 Q57 136 52.4 139.6 Q50 144 54 147 H64.4 Q66.4 143.6 64 139 Z" color={slipper} shade={['M48 144.4 H70 V150 H48 Z']} shadeOpacity={0.2} light={[ellipsePath(60, 140.4, 3, 1.3)]} outline={O} />
      <ArtDetail d="M39.6 137 L46 141 M46 137 L39.6 141 M60.4 137 L54 141 M54 137 L60.4 141" color="gold-deep" width={1} />
    </g>
  );
}

function Torso() {
  return (
    <g data-part="torso">
      <ArtPart
        d="M38 64 Q50 59 62 64 L60.6 86 Q50 90 39.4 86 Z"
        color="magic"
        shade={[ellipsePath(63, 78, 7, 18)]}
        shadeOpacity={0.28}
        light={[ellipsePath(41.5, 72, 2.6, 8)]}
        lightOpacity={0.4}
        outline={O}
      />
      {/* neckline and a little star on the bodice */}
      <ArtDetail d="M44 63.4 Q50 70 56 63.4" color="snow" width={1.4} opacity={0.9} />
      <Glint x={50} y={77} size={1.7} color="star" />
      {/* sash */}
      <ArtPart d="M39.4 83 Q50 87 60.6 83 L60.4 89 Q50 93 39.6 89 Z" color="gold" shade={[ellipsePath(62, 90, 6, 6)]} shadeColor="gold-deep" shadeOpacity={0.4} outline={O * 0.8} />
    </g>
  );
}

function Tutu({ spread = 1 }: { spread?: number }) {
  const tutu = TUTU_COLORS[useOutfit().tutu ?? ''] ?? TUTU_BASE;
  const sx = (x: number) => 50 + (x - 50) * spread;
  const back = `M${sx(40)} 86 C${sx(26)} 92 ${sx(8)} 102 ${sx(5)} 113 Q${sx(12)} 119 ${sx(20)} 115 Q${sx(29)} 121 ${sx(38)} 116 Q50 122 ${sx(62)} 116 Q${sx(71)} 121 ${sx(80)} 115 Q${sx(88)} 119 ${sx(95)} 113 C${sx(92)} 102 ${sx(74)} 92 ${sx(60)} 86 Z`;
  const front = `M${sx(41)} 88 C${sx(28)} 94 ${sx(12)} 102 ${sx(9)} 110 Q${sx(16)} 115 ${sx(23)} 111 Q${sx(31)} 117 ${sx(40)} 112 Q50 117 ${sx(60)} 112 Q${sx(69)} 117 ${sx(77)} 111 Q${sx(84)} 115 ${sx(91)} 110 C${sx(88)} 102 ${sx(72)} 94 ${sx(59)} 88 Z`;
  return (
    <g data-part="tutu">
      <ArtPart d={back} color={tutu.back} shade={[ellipsePath(50, 124, 60, 8), 'M60 80 H100 V124 H70 Z']} shadeColor="dusk-2" shadeOpacity={0.3} outline={O} />
      <ArtPart
        d={front}
        color={tutu.front}
        shade={[ellipsePath(50, 120, 60, 9), 'M62 84 H100 V120 H72 Z']}
        shadeColor="dusk-2"
        shadeOpacity={0.22}
        light={[ellipsePath(34, 100, 7, 3)]}
        lightOpacity={0.4}
        outline={O}
      />
      {/* layers of tulle and a pink edge */}
      <ArtDetail d={`M${sx(22)} 100 Q50 108 ${sx(78)} 100`} color="dusk-2" width={1.2} opacity={0.55} />
      <ArtDetail d={`M${sx(15)} 106 Q50 115 ${sx(85)} 106`} color={tutu.trim} width={2.2} opacity={0.95} />
      <Glint x={sx(24)} y={106} size={1.3} color="star" />
      <Glint x={sx(72)} y={98} size={1} color="star" />
      <Glint x={sx(50)} y={106} size={0.8} color="gold" />
    </g>
  );
}

/** Standing body, with the pose of the arms and the face of the state. */
function Standing({ arm, face, tilt, waveRight }: { arm: Arm; face: Face; tilt?: number; waveRight?: boolean }) {
  return (
    <g data-part="standing">
      <Legs />
      <Torso />
      <Tutu />
      <Arms arm={arm} waveRight={waveRight} />
      <Head face={face} tilt={tilt} />
    </g>
  );
}

/** Sitting down to rest: skirt spread on the ground, legs forward, hands on her lap, eyes closed. */
function Sitting() {
  const outfit = useOutfit();
  const slipper = SLIPPER_COLORS[outfit.slippers ?? ''] ?? SLIPPER_BASE;
  const tutu = TUTU_COLORS[outfit.tutu ?? ''] ?? TUTU_BASE;
  const lift = 27;
  return (
    <g data-part="sitting">
      <ArtLine d="M60 134 L84 138" color="parchment" width={5.2} outline={O} />
      <ArtPart d="M82 131 Q92 133 95 140 Q93 146 84 146.6 Q80 139 82 131 Z" color={slipper} shade={['M78 142 H100 V150 H78 Z']} shadeOpacity={0.2} light={[ellipsePath(87, 134.6, 3, 1.4)]} outline={O} />
      <g transform={`translate(0 ${lift})`}>
        <Torso />
      </g>
      <ArtPart
        d="M12 133 Q8 142 22 146 Q36 150 50 148 Q64 150 78 146 Q92 142 88 133 Q72 118 50 118 Q28 118 12 133 Z"
        color={tutu.back}
        shade={[ellipsePath(50, 152, 56, 9), 'M66 112 H100 V152 H74 Z']}
        shadeColor="dusk-2"
        shadeOpacity={0.28}
        outline={O}
      />
      <ArtPart
        d="M18 133 Q16 140 27 143 Q38 146 50 144.6 Q62 146 73 143 Q84 140 82 133 Q68 121 50 121 Q32 121 18 133 Z"
        color={tutu.front}
        shade={[ellipsePath(50, 148, 56, 8), 'M64 112 H100 V150 H72 Z']}
        shadeColor="dusk-2"
        shadeOpacity={0.2}
        light={[ellipsePath(36, 128, 7, 2.4)]}
        lightOpacity={0.4}
        outline={O}
      />
      <ArtDetail d="M22 138 Q50 148 78 138" color={tutu.trim} width={2.2} />
      <Glint x={32} y={136} size={1.3} color="star" />
      <Glint x={68} y={134} size={1} color="star" />
      <ArtLine d={`M39 ${69 + lift} C31 ${80 + lift} 36 ${89 + lift} 46 ${92 + lift}`} color="parchment" width={4.6} outline={O} />
      <ArtLine d={`M61 ${69 + lift} C69 ${80 + lift} 64 ${89 + lift} 54 ${92 + lift}`} color="parchment" width={4.6} outline={O} />
      <g transform={`translate(0 ${lift})`}>
        <Head face="asleep" tilt={-4} />
      </g>
    </g>
  );
}

/** Sparkles around her while she celebrates; they twinkle unless motion is reduced. */
function Twinkles({ animate }: { animate: boolean }) {
  const spots: Array<[number, number, number]> = [
    [8, 36, 2.2],
    [92, 30, 2],
    [10, 78, 1.5],
    [92, 76, 1.7],
    [30, 6, 1.4],
    [72, 4, 1.6],
  ];
  return (
    <g data-part="sparkles">
      {spots.map(([x, y, size], i) =>
        animate ? (
          <motion.g
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.15, 0.8] }}
            style={{ originX: 0.5, originY: 0.5 }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
          >
            <Glint x={x} y={y} size={size} color="star" />
          </motion.g>
        ) : (
          <Glint key={i} x={x} y={y} size={size} color="star" />
        ),
      )}
    </g>
  );
}

const MOTION: Record<BallerinaState, { animate: TargetAndTransition; transition: Transition } | null> = {
  idle: {
    animate: { rotate: [-1.6, 1.6, -1.6] },
    transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
  },
  greet: {
    animate: { rotate: [-1.2, 1.2, -1.2] },
    transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
  },
  pirouette: {
    animate: { scaleX: [1, 0.1, -1, 0.1, 1, 0.1, -1, 0.1, 1], y: [0, -6, -8, -8, -6, -8, -8, -6, 0] },
    transition: { duration: BALLERINA_ANIMATION_MS.pirouette / 1000, ease: 'easeInOut' },
  },
  encourage: {
    animate: { y: [0, 7, 7, 0], rotate: [0, -3, -3, 0] },
    transition: { duration: BALLERINA_ANIMATION_MS.encourage / 1000, ease: 'easeInOut', times: [0, 0.4, 0.7, 1] },
  },
  rest: null,
  celebrate: {
    animate: { y: [0, -13, 0] },
    transition: { duration: 1.5, repeat: Infinity, repeatDelay: 0.3, ease: 'easeInOut' },
  },
};

/** The ballerina: one pose per state. Poses are static; motion only wraps them. */
export function BallerinaArt({ state }: { state: BallerinaState }) {
  const reduce = useReducedMotion();
  const body: ReactNode = (() => {
    switch (state) {
      case 'idle':
        return <Standing arm="low" face="open" />;
      case 'greet':
        return <Standing arm="wave" face="happy" waveRight={!reduce} />;
      case 'pirouette':
        return <Standing arm="oval" face="happy" />;
      case 'encourage':
        return <Standing arm="out" face="soft" tilt={-4} />;
      case 'rest':
        return <Sitting />;
      case 'celebrate':
        return <Standing arm="up" face="happy" />;
    }
  })();
  const motionSpec = MOTION[state];
  return (
    <g data-state-art={state}>
      {state === 'celebrate' && <Twinkles animate={!reduce} />}
      {reduce || !motionSpec ? (
        <g data-part="figure" transform={state === 'pirouette' ? 'translate(0 -6)' : undefined}>
          {body}
        </g>
      ) : (
        <motion.g
          key={state}
          data-part="figure"
          style={{ originX: 0.5, originY: 1 }}
          animate={motionSpec.animate}
          transition={motionSpec.transition}
        >
          {body}
        </motion.g>
      )}
    </g>
  );
}
