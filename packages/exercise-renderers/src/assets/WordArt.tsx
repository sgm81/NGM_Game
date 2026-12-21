import type { WordId } from '@nubo/shared-types';
import type { ReactNode } from 'react';
import { ArtDetail, ArtLine, ArtPart, Glint, circlePath, ellipsePath } from '@nubo/ui';

/**
 * The pictures of the closed vocabulary of the sounds skill (D4, D6): original art in SVG code, with design tokens only,
 * the uniform ink outline of every Nubo drawing and the same cream cloth tile as the series. Each object is big,
 * in the middle, and can be recognised without a word beside it. No brands, no known characters.
 */

const TILE = 'M12 4 H88 Q96 4 96 12 V88 Q96 96 88 96 H12 Q4 96 4 88 V12 Q4 4 12 4 Z';
const W = 2; // outline of the object

const pictures: Record<WordId, ReactNode> = {
  // A golden crescent with two little stars.
  luna: (
    <>
      <ArtPart d="M58 16 A36 36 0 1 0 58 84 A40 40 0 0 1 58 16 Z" color="gold" shade={['M18 60 H80 V90 H18 Z']} shadeOpacity={0.18} light={[ellipsePath(32, 38, 5, 11)]} lightOpacity={0.5} outline={W} />
      <Glint x={74} y={30} size={3.4} color="star" />
      <Glint x={80} y={58} size={2.4} color="star" />
    </>
  ),
  // A magnifying glass: round lens, golden rim, handle.
  lupa: (
    <>
      <ArtLine d="M60 60 L82 82" color="gold-deep" width={9} outline={W} />
      <ArtPart d={circlePath(44, 44, 28)} color="gold" outline={W} />
      <ArtPart d={circlePath(44, 44, 20)} color="sky" light={[ellipsePath(36, 35, 8, 3.4)]} lightOpacity={0.7} shade={['M20 52 H70 V70 H20 Z']} outline={1.4} />
    </>
  ),
  // A house: yellow walls, a red roof, a door and a window.
  casa: (
    <>
      <ArtPart d="M20 48 H80 V84 H20 Z" color="gold" shade={['M20 74 H80 V84 H20 Z']} light={[ellipsePath(32, 55, 7, 2.4)]} lightOpacity={0.5} outline={W} />
      <ArtPart d="M12 50 L50 16 L88 50 Z" color="circus-berry" shade={['M12 44 H88 V50 H12 Z']} light={[ellipsePath(38, 33, 8, 2.6)]} lightOpacity={0.4} outline={W} />
      <ArtPart d="M43 62 H59 V84 H43 Z" color="encourage" outline={1.6} />
      <ArtPart d="M26 56 H38 V68 H26 Z" color="sky" outline={1.6} />
      <ArtPart d="M64 56 H76 V68 H64 Z" color="sky" outline={1.6} />
    </>
  ),
  // A bed from the side: headboard, mattress, blanket and pillow.
  cama: (
    <>
      <ArtPart d="M14 32 H24 V80 H14 Z" color="gold-deep" outline={W} />
      <ArtPart d="M80 52 H88 V80 H80 Z" color="gold-deep" outline={W} />
      <ArtPart d="M20 54 H84 V68 H20 Z" color="snow" outline={W} />
      <ArtPart d="M40 46 H84 V62 H40 Z" color="dusk-2" shade={['M40 56 H84 V62 H40 Z']} light={[ellipsePath(54, 49, 7, 1.8)]} lightOpacity={0.4} outline={W} />
      <ArtPart d={ellipsePath(32, 47, 11, 6.5)} color="dusk-3" light={[ellipsePath(29, 45, 4, 1.6)]} outline={1.6} />
      <ArtDetail d="M24 70 V80 M80 70 V80" color="ink" width={2} />
    </>
  ),
  // A yellow duck from the side, with an orange beak.
  pato: (
    <>
      <ArtPart d="M18 60 Q20 80 46 80 Q76 80 80 58 Q70 62 64 58 Q56 50 40 54 Q26 56 18 60 Z" color="star" shade={['M18 70 H82 V84 H18 Z']} shadeColor="gold-deep" shadeOpacity={0.3} light={[ellipsePath(38, 66, 8, 2.4)]} lightOpacity={0.6} outline={W} />
      <ArtPart d={circlePath(62, 34, 17)} color="star" light={[ellipsePath(55, 27, 5, 2.4)]} lightOpacity={0.6} outline={W} />
      <ArtPart d="M76 33 Q92 34 92 40 Q92 45 76 43 Z" color="encourage" outline={1.6} />
      <ArtPart d={circlePath(66, 30, 2.6)} color="ink" outline={0.1} />
      <ArtPart d="M30 62 Q42 60 52 66 Q44 76 32 72 Z" color="gold" outline={1.4} />
      <ArtDetail d="M10 90 Q20 85 30 90 T50 90 T70 90 T90 90" color="sky" width={2.4} opacity={0.9} />
    </>
  ),
  // A garden spade: wooden handle with a grip, a metal blade and a little mound.
  pala: (
    <>
      <ArtPart d="M20 86 Q50 74 80 86 Z" color="gold-deep" outline={1.6} />
      <ArtLine d="M62 14 L40 58" color="gold-deep" width={5} outline={W} />
      <ArtLine d="M56 14 H70" color="gold-deep" width={5} outline={W} />
      <ArtPart d="M26 56 L48 48 L58 66 Q50 82 38 80 Q24 76 26 56 Z" color="sky" shade={['M26 70 H60 V84 H26 Z']} light={[ellipsePath(38, 60, 3, 7)]} lightOpacity={0.6} outline={W} />
    </>
  ),
  // The sun: a round yellow face with a ring of triangular rays.
  sol: (
    <>
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i * 36 - 90) * (Math.PI / 180);
        const b = 0.2;
        const pt = (r: number, d: number) => `${(50 + r * Math.cos(a + d)).toFixed(1)} ${(50 + r * Math.sin(a + d)).toFixed(1)}`;
        return <ArtPart key={i} d={`M${pt(26, -b)} L${pt(42, 0)} L${pt(26, b)} Z`} color="gold" outline={1.6} />;
      })}
      <ArtPart d={circlePath(50, 50, 24)} color="star" shade={['M20 56 Q50 46 80 58 V80 H20 Z']} shadeColor="gold-deep" shadeOpacity={0.25} light={[ellipsePath(41, 40, 8, 3.4)]} lightOpacity={0.6} outline={W} />
    </>
  ),
  // A bowl of soup with steam.
  sopa: (
    <>
      <ArtDetail d="M38 30 Q32 22 38 14 M52 32 Q46 22 52 12 M66 30 Q60 22 66 14" color="ink-soft" width={2.6} opacity={0.7} />
      <ArtPart d="M12 46 H88 Q86 80 50 84 Q14 80 12 46 Z" color="circus-berry" shade={['M12 68 H88 V86 H12 Z']} light={[ellipsePath(26, 54, 6, 2.4)]} lightOpacity={0.5} outline={W} />
      <ArtPart d={ellipsePath(50, 46, 38, 8)} color="encourage" light={[ellipsePath(38, 45, 8, 2)]} lightOpacity={0.4} outline={W} />
      <ArtPart d={circlePath(40, 46, 2.6)} color="gold" outline={0.1} />
      <ArtPart d={circlePath(58, 47, 2.4)} color="mint" outline={0.1} />
    </>
  ),
  // An open hand: palm and five fingers.
  mano: (
    <>
      <ArtPart d="M30 52 L22 40 Q18 32 25 30 Q30 29 34 36 L38 44 L38 18 Q38 11 45 11 Q52 11 52 18 L52 40 L54 14 Q55 8 61 9 Q67 10 66 16 L64 40 L70 22 Q73 17 78 19 Q83 21 80 27 L72 48 L80 38 Q85 34 88 38 Q90 42 86 47 Q78 66 66 76 Q62 88 46 88 Q32 86 30 72 Z" color="dusk-3" shade={['M20 70 H92 V92 H20 Z']} shadeOpacity={0.14} light={[ellipsePath(44, 62, 7, 3)]} lightOpacity={0.5} outline={W} />
    </>
  ),
  // A treasure map: folded parchment, a river, a dotted path and a cross.
  mapa: (
    <>
      <ArtPart d="M12 22 L36 16 L64 24 L88 16 V78 L64 86 L36 78 L12 84 Z" color="parchment" shade={['M12 70 H88 V90 H12 Z']} shadeColor="gold-deep" shadeOpacity={0.18} outline={W} />
      <ArtDetail d="M36 16 V78 M64 24 V86" color="gold-deep" width={1.2} opacity={0.7} />
      <ArtDetail d="M16 36 Q26 46 34 40 Q44 32 50 44 Q58 58 74 52" color="sky" width={4} />
      <ArtDetail d="M20 70 Q30 56 44 62 Q58 68 70 40" color="ink-soft" width={2} />
      <ArtLine d="M66 26 L78 38 M78 26 L66 38" color="circus-berry" width={4} outline={0.9} />
    </>
  ),
  // A bear's face: round brown head, ears, a pale muzzle and a dark nose.
  oso: (
    <>
      <ArtPart d={circlePath(24, 26, 12)} color="gold-deep" outline={W} />
      <ArtPart d={circlePath(76, 26, 12)} color="gold-deep" outline={W} />
      <ArtPart d={circlePath(24, 26, 6)} color="dusk-3" outline={1} />
      <ArtPart d={circlePath(76, 26, 6)} color="dusk-3" outline={1} />
      <ArtPart d={circlePath(50, 54, 34)} color="gold-deep" shade={['M10 70 Q50 60 90 72 V92 H10 Z']} shadeOpacity={0.25} light={[ellipsePath(34, 36, 8, 3.6)]} lightOpacity={0.35} outline={W} />
      <ArtPart d={ellipsePath(50, 66, 15, 12)} color="circus-cream" outline={1.6} />
      <ArtPart d={ellipsePath(50, 59, 6, 4.4)} color="ink" outline={0.1} />
      <ArtDetail d="M50 63 V70 M44 73 Q50 78 56 73" color="ink" width={1.8} />
      <ArtPart d={circlePath(36, 46, 3.4)} color="ink" outline={0.1} />
      <ArtPart d={circlePath(64, 46, 3.4)} color="ink" outline={0.1} />
    </>
  ),
  // An eye: almond shape, brown iris, dark pupil, lashes and a brow.
  ojo: (
    <>
      <ArtDetail d="M22 28 Q50 10 78 28" color="ink" width={3.4} />
      <ArtLine d="M30 38 L24 28 M50 32 V22 M70 38 L76 28" color="ink" width={2.4} outline={0.1} />
      <ArtPart d="M10 56 Q50 18 90 56 Q50 92 10 56 Z" color="snow" shade={['M10 70 H90 V92 H10 Z']} shadeOpacity={0.14} outline={W} />
      <ArtPart d={circlePath(50, 56, 20)} color="gold-deep" light={[ellipsePath(44, 48, 6, 3)]} lightOpacity={0.4} outline={1.6} />
      <ArtPart d={circlePath(50, 56, 9)} color="ink" outline={0.1} />
      <ArtPart d={circlePath(45, 51, 3.4)} color="snow" outline={0.1} />
    </>
  ),
  // A tomato: round red body with a green star-shaped calyx.
  tomate: (
    <>
      <ArtPart d="M50 24 C20 18 10 44 14 62 C18 84 36 90 50 90 C64 90 82 84 86 62 C90 44 80 18 50 24 Z" color="encourage" shade={['M14 66 Q50 58 90 68 V94 H10 Z']} shadeOpacity={0.22} light={[ellipsePath(34, 42, 7, 11)]} lightOpacity={0.45} outline={W} />
      <ArtPart d="M50 22 L40 12 L46 24 L28 22 L42 32 L50 36 L58 32 L72 22 L54 24 L60 12 Z" color="success" light={[ellipsePath(46, 24, 5, 1.6)]} lightOpacity={0.4} outline={1.6} />
    </>
  ),
};

export interface WordPictureProps {
  word: WordId;
  className?: string;
}

/** One word as a picture on its cloth tile, 100×100. Decorative: the button or figure that holds it carries the name. */
export function WordPicture({ word, className }: WordPictureProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false" className={className} data-word={word}>
      <ArtPart d={TILE} color="circus-cream" shade={['M4 76 H96 V96 H4 Z']} shadeColor="gold-deep" shadeOpacity={0.16} light={[ellipsePath(30, 12, 18, 3)]} lightOpacity={0.5} outline={0.9} />
      {pictures[word]}
    </svg>
  );
}

export const WORD_PICTURE_IDS = Object.keys(pictures) as WordId[];
