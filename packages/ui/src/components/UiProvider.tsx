import { MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/** Wraps the app so every Motion animation respects the system's reduced-motion setting. */
export function UiProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
