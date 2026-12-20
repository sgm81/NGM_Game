import { fill } from '@nubo/ui';
import { SCENE_H, SCENE_W } from './ThemeArt';

/**
 * The veil that covers a stimulus (RF21): a soft cloud with a question mark over the whole scene, so the
 * child sees that there WAS something, and that it is hidden, by shape and not only by color.
 */
export function CoverArt() {
  return (
    <g data-cover="clouds">
      <rect width={SCENE_W} height={SCENE_H} style={fill('mist')} opacity="0.94" />
      <g style={fill('snow')}>
        <circle cx="60" cy="62" r="20" />
        <circle cx="86" cy="52" r="26" />
        <circle cx="116" cy="54" r="24" />
        <circle cx="140" cy="64" r="18" />
        <rect x="58" y="62" width="100" height="20" rx="10" />
      </g>
      <circle cx="30" cy="22" r="1.8" style={fill('gold')} />
      <circle cx="172" cy="30" r="1.4" style={fill('gold')} />
      <circle cx="154" cy="14" r="1.1" style={fill('magic')} />
      <text
        x="100"
        y="72"
        textAnchor="middle"
        fontSize="42"
        fontWeight="700"
        style={{ ...fill('magic'), fontFamily: 'var(--font-sans)' }}
      >
        ?
      </text>
    </g>
  );
}
