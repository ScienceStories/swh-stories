import { keyframes } from '@mui/material/styles';

import {
  codeLabel, motion, onPaper, palette, REDUCED_MOTION,
} from '../../../configs/designTokens';

// The wheel is drawn once around, then a wave of light keeps going round it.
const DRAW_MS = 1300;
const BRACKET_MS = 420;
const WAVE_MS = 1800;
// When the wheel starts to come up: a load over sooner than this never shows it.
export const ARRIVE_DELAY_MS = 250;
// When every bracket is in place.
export const WHEEL_DRAWN_MS = ARRIVE_DELAY_MS + DRAW_MS + BRACKET_MS;
// How long a held drawing takes to fade off the story.
export const HOLD_FADE_MS = 450;

const appear = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

// A bracket sliding out from the hub to its place.
const open = keyframes`
  from { opacity: 0; transform: translateY(7px); }
  to { opacity: 1; transform: none; }
`;

const wave = keyframes`
  0%, 55%, 100% { opacity: 1; }
  20% { opacity: 0.28; }
`;

// A delay moved back by the time the loading page has already been showing, so a loader the SDK
// mounts again partway through a load carries on where the last one was.
const after = (delayMs: number, elapsedMs: number) => `${Math.round(delayMs - elapsedMs)}ms`;

const styles = {
  bracket: (color: string, order: number, elapsedMs: number) => ({
    animation: [
      `${open} ${BRACKET_MS}ms ${motion.easing.enter} `
        + `${after(ARRIVE_DELAY_MS + (order * DRAW_MS), elapsedMs)} both`,
      `${wave} ${WAVE_MS}ms ease-in-out `
        + `${after(WHEEL_DRAWN_MS + (order * WAVE_MS), elapsedMs)} infinite`,
    ].join(', '),
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: 3.4,

    [REDUCED_MOTION]: {
      animation: 'none',
    },
  }),
  content: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: 3,
  },
  // Kept over the window after the SDK has shown the story, letting clicks through as it fades.
  hold: (isLeaving: boolean) => ({
    inset: 0,
    opacity: isLeaving ? 0 : 1,
    pointerEvents: 'none',
    position: 'fixed',
    transition: `opacity ${HOLD_FADE_MS}ms ${motion.easing.enter}`,
    zIndex: 1500,
  }),
  label: (elapsedMs: number) => ({
    ...codeLabel,
    animation: `${appear} 600ms ease ${after(ARRIVE_DELAY_MS + 200, elapsedMs)} both`,
    color: onPaper.muted,

    [REDUCED_MOTION]: {
      animation: 'none',
    },
  }),
  // Covers the SDK's loading page edge to edge, its spinner and message included.
  root: {
    alignItems: 'center',
    bgcolor: palette.paper,
    display: 'flex',
    inset: 0,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'absolute',
    zIndex: 1,
  },
  wheel: {
    display: 'block',
    height: { md: 112, xs: 92 },
    overflow: 'visible',
    width: 'auto',
  },
};

export default styles;
