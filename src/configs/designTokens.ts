import { alpha, keyframes } from '@mui/material/styles';

/**
 * The site's materials: white paper, the ink of a code window, and the warm ramp of the Software
 * Heritage mark, red through orange to yellow. Pages compose these in their own `*.styles.ts`;
 * nothing here is a component.
 */

export const palette = {
  ink: '#191413',
  inkSoft: '#2a2321',
  orange: '#f07c20',
  paper: '#ffffff',
  paperDeep: '#f6f4f3',
  red: '#e20427',
  redDeep: '#b8031f',
  yellow: '#f6b415',
} as const;

// The mark's ramp, in the order its brackets run.
export const ramp = [palette.red, '#e8401f', palette.orange, '#f49a1a', palette.yellow] as const;

export const onInk = {
  hairline: alpha(palette.paper, 0.14),
  muted: alpha(palette.paper, 0.6),
  text: alpha(palette.paper, 0.92),
} as const;

export const onPaper = {
  hairline: alpha(palette.ink, 0.12),
  muted: alpha(palette.ink, 0.62),
  text: alpha(palette.ink, 0.86),
} as const;

// Code on ink, in tints of the mark's ramp.
export const syntax = {
  comment: alpha(palette.paper, 0.5),
  keyword: palette.yellow,
  number: '#ff8a70',
  string: '#f7a563',
  text: onInk.text,
} as const;

// Crisp corners: windows and plates, not pills.
export const radii = {
  none: 0,
  sm: '2px',
  md: '4px',
} as const;

export const motion = {
  duration: {
    enter: 900,
    fast: 200,
  },
  easing: {
    enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;

// The transition for hover and focus changes.
export const quick = `${motion.duration.fast}ms ${motion.easing.enter}`;

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const REDUCED_MOTION = `@media ${REDUCED_MOTION_QUERY}`;

// The state an element reaches once it scrolls into view, set with
// `data-in-view={isInView || undefined}`: one style per element, the attribute switching state.
export const IN_VIEW = '&[data-in-view]';

export const layout = {
  barHeight: { md: 72, xs: 60 },
  contentMaxWidth: 1440,
  gutter: { md: 6, xs: 2.5 },
} as const;

export const fonts = {
  code: '"IBM Plex Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  display: '"Alegreya", Georgia, "Times New Roman", serif',
  text: '"Alegreya Sans", system-ui, -apple-system, "Segoe UI", sans-serif',
} as const;

// Identifiers and small facts, as the archive writes them: SWHIDs, file names, Q numbers.
export const codeLabel = {
  fontFamily: fonts.code,
  fontFeatureSettings: '"zero" 1',
  fontSize: '0.75rem',
  letterSpacing: 0,
  lineHeight: 1.5,
} as const;

export const displayType = {
  fontFamily: fonts.display,
  fontWeight: 400,
  letterSpacing: '-0.02em',
  lineHeight: 1,
  textWrap: 'balance',
} as const;

export const overline = {
  fontFamily: fonts.text,
  fontSize: '0.8125rem',
  fontWeight: 700,
  letterSpacing: '0.1em',
  lineHeight: 1.4,
  textTransform: 'uppercase',
} as const;

export const proseType = {
  fontFamily: fonts.text,
  fontSize: { md: '1.375rem', xs: '1.1875rem' },
  lineHeight: 1.5,
  textWrap: 'pretty',
} as const;

export const focusRing = (color: string = palette.red, outlineOffset = '3px') => ({
  outline: `2px solid ${color}`,
  outlineOffset,
});

// Frosted glass laid over content that hasn't settled yet: a page coming out of its loader.
export const frost = {
  filter: 'blur(14px) saturate(1.15)',
  opacity: 0.45,
} as const;

const clearing = keyframes`
  from { filter: ${frost.filter}; opacity: ${frost.opacity}; }
  to { filter: none; opacity: 1; }
`;

// Content coming into focus through the frost, once, as it mounts. It waits at the frost while
// `isWaiting`, then clears.
export const clearThroughFrost = (isWaiting: boolean) => ({
  animation: `${clearing} ${motion.duration.enter}ms ${motion.easing.enter} both`,
  animationPlayState: isWaiting ? 'paused' : 'running',

  [REDUCED_MOTION]: {
    animation: 'none',
  },
});

// The frosted ink laid over the page behind an overlay: the page stays in view, out of focus.
export const overlayBackdrop = {
  backdropFilter: 'saturate(120%) blur(14px)',
  bgcolor: alpha(palette.ink, 0.36),
  WebkitBackdropFilter: 'saturate(120%) blur(14px)',
} as const;

export const overlayPanel = {
  backdropFilter: 'saturate(140%) blur(24px)',
  backgroundImage: 'none',
  bgcolor: alpha(palette.paper, 0.94),
  border: `1px solid ${alpha(palette.paper, 0.6)}`,
  borderRadius: radii.md,
  boxShadow: `0 30px 80px ${alpha('#000', 0.35)}`,
  boxSizing: 'border-box',
  color: palette.ink,
  WebkitBackdropFilter: 'saturate(140%) blur(24px)',
} as const;

export const overlayArrive = keyframes`
  from { filter: blur(8px); opacity: 0; transform: translateY(16px) scale(0.985); }
  to { filter: none; opacity: 1; transform: none; }
`;

// Reveal into view, used with `useInView` and `data-in-view`.
export const reveal = {
  opacity: 0,
  transform: 'translateY(24px)',
  transition: `opacity ${motion.duration.enter}ms ${motion.easing.enter}, `
    + `transform ${motion.duration.enter}ms ${motion.easing.enter}`,

  [IN_VIEW]: {
    opacity: 1,
    transform: 'none',
  },
  [REDUCED_MOTION]: {
    opacity: 1,
    transform: 'none',
    transition: 'none',
  },
} as const;

// Read by screen readers and search engines, not shown.
export const visuallyHidden = {
  border: 0,
  clip: 'rect(0 0 0 0)',
  height: '1px',
  m: '-1px',
  overflow: 'hidden',
  p: 0,
  position: 'absolute',
  whiteSpace: 'nowrap',
  width: '1px',
} as const;
