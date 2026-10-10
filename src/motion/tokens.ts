import type { Transition } from 'motion/react';

export const DURATION = {
  micro: 0.12,    // 120ms
  standard: 0.22, // 220ms
  large: 0.36,    // 360ms
} as const;

export const EASING = {
  smooth: [0.2, 0.8, 0.2, 1] as const,
  default: [0.2, 0.8, 0.2, 1] as const,
};

export const SPRINGS = {
  snappy: {
    type: 'spring',
    stiffness: 400,
    damping: 30,
  } as Transition,
  gentle: {
    type: 'spring',
    stiffness: 220,
    damping: 26,
  } as Transition,
  pop: {
    type: 'spring',
    stiffness: 500,
    damping: 18,
  } as Transition,
} as const;

/**
 * Returns accessible transition respecting reduced motion preference.
 */
export function getAccessibleTransition(
  transition: Transition,
  prefersReducedMotion: boolean
): Transition {
  if (prefersReducedMotion) {
    return {
      duration: 0.1,
      ease: 'linear',
    };
  }
  return transition;
}

export const VARIANTS = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  cardEnter: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  slideRight: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  },
  panelEnterDesktop: {
    initial: { x: '100%', opacity: 0.8 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '100%', opacity: 0.8 },
  },
  sheetEnterMobile: {
    initial: { y: '100%' },
    animate: { y: 0 },
    exit: { y: '100%' },
  },
} as const;
