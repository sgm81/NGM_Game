import { fill, stroke } from '../cn';
import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath } from './art';

/** The three props of the circus corner of the virtual world (RF17). All colors are tokens. */
export type WorldPropId = 'drum' | 'bell' | 'balloons';
export const WORLD_PROP_IDS: readonly WorldPropId[] = ['drum', 'bell', 'balloons'];

const O = 2;

/** A striped circus drum with gold rims and cords, and two drumsticks resting on top. */
function Drum() {
  const stripes = [0, 1, 2, 3, 4].map((i) => <rect key={i} x={16 + i * 13.6} y="30" width="6.8" height="60" style={fill('circus-berry')} />);
  return (
    <>
      <ArtPart d="M16 40 V70 A34 11 0 0 0 84 70 V40 A34 11 0 0 1 16 40 Z" color="circus-cream" shade={['M62 30 H90 V90 H62 Z']} shadeOpacity={0.24} outline={O}>
        {stripes}
      </ArtPart>
      <ArtDetail d="M16 70 A34 11 0 0 0 84 70" color="gold" width={3.4} />
      <ArtDetail d="M16 46 L30 66 L44 50 L58 68 L72 50 L84 64" color="gold-deep" width={1.8} />
      <ArtPart d={ellipsePath(50, 40, 34, 11)} color="parchment" light={[ellipsePath(38, 37, 14, 3.2)]} lightOpacity={0.7} shade={[ellipsePath(58, 46, 30, 8)]} shadeOpacity={0.14} outline={O} />
      <ArtDetail d={ellipsePath(50, 40, 34, 11)} color="gold" width={3} />
      <ArtLine d="M26 6 L44 34" color="parchment" width={4} outline={1.6} />
      <ArtLine d="M74 6 L56 34" color="parchment" width={4} outline={1.6} />
      <ArtPart d={circlePath(26, 6, 5.4)} color="gold" light={[ellipsePath(24, 4, 2.4, 1.6)]} outline={1.6} />
      <ArtPart d={circlePath(74, 6, 5.4)} color="gold" light={[ellipsePath(72, 4, 2.4, 1.6)]} outline={1.6} />
    </>
  );
}

/** A brass hand bell with a ribbon bow and a round clapper. */
function Bell() {
  return (
    <>
      <ArtPart d="M24 70 C24 40 32 24 50 24 C68 24 76 40 76 70 L86 80 Q50 90 14 80 Z" color="gold" shade={['M58 20 H92 V92 H58 Z']} shadeColor="gold-deep" shadeOpacity={0.45} light={[ellipsePath(38, 46, 5, 16)]} lightOpacity={0.6} outline={O} />
      <ArtDetail d="M20 76 Q50 86 80 76" color="gold-deep" width={2.4} />
      <ArtDetail d="M28 56 Q50 64 72 56" color="gold-deep" width={1.8} opacity={0.8} />
      <ArtPart d={circlePath(50, 88, 7)} color="gold-deep" light={[ellipsePath(48, 85.4, 2.6, 1.6)]} outline={O} />
      <ArtPart d="M43 24 Q43 8 50 8 Q57 8 57 24 Z" color="magic" shade={['M52 6 H60 V26 H52 Z']} shadeOpacity={0.3} outline={O} />
      <ArtPart d="M50 24 C36 22 24 26 20 18 C28 12 42 14 50 24 Z M50 24 C64 22 76 26 80 18 C72 12 58 14 50 24 Z" color="circus-berry" light={[ellipsePath(30, 18, 5, 2)]} lightOpacity={0.5} outline={1.6} />
      <ArtPart d={circlePath(50, 24, 4)} color="star" outline={1.4} />
      <Glint x={34} y={44} size={2.2} color="snow" />
    </>
  );
}

/** Three balloons tied together with a string. */
function Balloons() {
  const balloon = (cx: number, cy: number, rx: number, ry: number, color: string, lightX: number) => (
    <>
      <ArtLine d={`M${cx} ${cy + ry} Q${(cx + 50) / 2 + (cx < 50 ? -4 : 4)} ${(cy + ry + 90) / 2} 50 92`} color="ink-soft" width={1.2} outline={0.5} />
      <ArtPart d={ellipsePath(cx, cy, rx, ry)} color={color} shade={[ellipsePath(cx + rx * 0.5, cy + ry * 0.3, rx * 0.7, ry)]} shadeOpacity={0.24} light={[ellipsePath(cx - rx * lightX, cy - ry * 0.45, rx * 0.22, ry * 0.3)]} lightOpacity={0.75} outline={O} />
      <ArtPart d={`M${cx} ${cy + ry - 1} l-4 6 h8 Z`} color={color} outline={1.4} />
    </>
  );
  return (
    <>
      {balloon(30, 40, 20, 24, 'circus-berry', 0.5)}
      {balloon(70, 40, 20, 24, 'sky', 0.5)}
      {balloon(50, 26, 20, 24, 'gold', 0.5)}
      <ArtPart d={circlePath(50, 92, 3)} color="dusk-3" outline={1.4} />
    </>
  );
}

/** Picture of a prop, 100×100, decorative (the button around it carries the name). */
export function PropArt({ id, className }: { id: WorldPropId; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" role="presentation" data-prop-art={id} className={className} overflow="visible">
      {id === 'drum' ? <Drum /> : id === 'bell' ? <Bell /> : <Balloons />}
    </svg>
  );
}

type IconProps = { className?: string };

/** A little circus tent: the sign of the circus corner. */
export function TentIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" data-icon="tent" className={className}>
      <ArtPart d="M6 34 L8 18 Q20 10 32 18 L34 34 Z" color="circus-cream" shade={['M22 8 H40 V40 H22 Z']} shadeOpacity={0.2} outline={1.6}>
        <path d="M8 18 L12 34 L16 34 L17 14 Z M23 14 L24 34 L28 34 L32 18 Z" style={fill('circus-berry')} />
      </ArtPart>
      <ArtPart d="M17 34 Q20 24 23 34 Z" color="dusk-1" outline={1.2} />
      <ArtLine d="M20 12 V4" color="ink" width={1.2} outline={0.4} />
      <path d="M20 3 L27 5.4 L20 8 Z" strokeWidth="0.6" strokeLinejoin="round" style={{ ...fill('gold'), ...stroke('ink') }} />
    </svg>
  );
}

/** A padlock: the circus is closed for now (a shape, not only a color). */
export function LockIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" data-icon="lock" className={className}>
      <ArtLine d="M12 18 V13 Q12 6 20 6 Q28 6 28 13 V18" color="ink-soft" width={3.4} outline={1.2} />
      <ArtPart d="M8 18 H32 Q34 18 34 20 V32 Q34 35 31 35 H9 Q6 35 6 32 V20 Q6 18 8 18 Z" color="gold" shade={['M22 16 H36 V37 H22 Z']} shadeColor="gold-deep" shadeOpacity={0.4} light={[ellipsePath(13, 23, 2.6, 4)]} lightOpacity={0.6} outline={1.6} />
      <ArtPart d={circlePath(20, 25.4, 2.8)} color="ink" outline={0.4} />
      <ArtLine d="M20 26 V31" color="ink" width={2.4} outline={0.2} />
    </svg>
  );
}
