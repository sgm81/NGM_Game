import { motion, useReducedMotion } from 'motion/react';
import { CELEBRATION_MS } from '../tokens';
import { StarShape } from '../assets/icons';

/** At most 12 particles, only transform and opacity, never longer than CELEBRATION_MS (D8). */
export const SPARKLE_COUNT = 12;
export const SPARKLE_DURATION_S = 0.95;
export const SPARKLE_MAX_DELAY_S = 0.2;
export const SPARKLES_TOTAL_MS = (SPARKLE_DURATION_S + SPARKLE_MAX_DELAY_S) * 1000;

if (SPARKLES_TOTAL_MS > CELEBRATION_MS) throw new Error('Sparkles exceed the celebration budget');

/** Burst of stars around its (relatively positioned) parent. Renders nothing with reduced motion. */
export function Sparkles({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <span
      data-testid="sparkles"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className ?? ''}`}
    >
      {Array.from({ length: SPARKLE_COUNT }, (_, i) => {
        const angle = (i / SPARKLE_COUNT) * Math.PI * 2;
        const distance = i % 2 === 0 ? 90 : 62;
        return (
          <motion.span
            key={i}
            data-sparkle=""
            className="absolute left-1/2 top-1/2 -ml-3 -mt-3 block size-6"
            initial={{ opacity: 0, scale: 0.2, x: 0, y: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0.2, 1.1, 0.5],
              x: Math.cos(angle) * distance,
              y: Math.sin(angle) * distance,
            }}
            transition={{
              duration: SPARKLE_DURATION_S,
              delay: (i / SPARKLE_COUNT) * SPARKLE_MAX_DELAY_S,
              ease: 'easeOut',
            }}
          >
            <StarShape className="size-full" />
          </motion.span>
        );
      })}
    </span>
  );
}
