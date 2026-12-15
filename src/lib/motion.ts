// src/lib/motion.ts
// Centralised motion tokens and spring presets for the app.
// These values are referenced from CSS (tokens.css) and from components.

export const motionDurations = {
  instant: 90, // ms
  fast: 140,
  base: 220,
  slow: 320,
  screen: 340,
  sheet: 420,
  progress: 600,
} as const;

export const motionEasings = {
  glide: "cubic-bezier(0.22, 1, 0.36, 1)",
  "in-out": "cubic-bezier(0.65, 0, 0.35, 1)",
  exit: "cubic-bezier(0.4, 0, 1, 1)",
  pop: "cubic-bezier(0.34, 1.56, 0.64, 1)",
} as const;

export const motionSprings = {
  snap: { type: "spring", stiffness: 420, damping: 36, mass: 1 } as const,
  soft: { type: "spring", stiffness: 260, damping: 30, mass: 1 } as const,
} as const;

/**
 * Hook to detect prefers-reduced-motion.
 * Returns true if the user prefers reduced motion.
 */
export const useReducedMotion = (): boolean => {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};
