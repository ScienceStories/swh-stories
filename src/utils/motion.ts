import { REDUCED_MOTION_QUERY } from '../configs/designTokens';

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** Scripted smooth scrolling ignores the reader's reduced motion setting unless it is asked for. */
export const getScrollBehavior = (): ScrollBehavior => (prefersReducedMotion() ? 'auto' : 'smooth');
