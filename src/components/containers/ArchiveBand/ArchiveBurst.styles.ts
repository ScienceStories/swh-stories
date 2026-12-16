import { alpha, keyframes } from '@mui/material/styles';

import {
  IN_VIEW, motion, palette, REDUCED_MOTION,
} from '../../../configs/designTokens';
import type { Ring } from './rings';

// Where the rings and the glow are centered, across and down the band.
const CENTER = { left: { md: '86%', xs: '100%' }, top: { md: '50%', xs: '100%' } } as const;
// The widest ring: past the band's edges, so it is never seen whole.
const WIDEST = { md: 'max(1240px, 92vw)', xs: '880px' } as const;

const BLOOM_MS = 1600;
const BLOOM_STEP_MS = 130;
const WAVE_MS = 7200;
const WAVE_STEP_MS = 420;

const turn = keyframes`
  to { transform: rotate(1turn); }
`;

const breathe = keyframes`
  from { opacity: 0.55; transform: translate(-50%, -50%) scale(0.9); }
  to { opacity: 1; transform: translate(-50%, -50%) scale(1.12); }
`;

// Light that leaves the center and crosses the rings one after another.
const wave = keyframes`
  0%, 46%, 100% { opacity: 0.42; }
  16% { opacity: 0.95; }
`;

const centered = {
  ...CENTER,
  position: 'absolute',
  transform: 'translate(-50%, -50%)',
} as const;

// Yellow at the heart, then paler and fainter toward the text.
const strokeOf = (index: number) => [
  palette.paper,
  '#ffe3a1',
  palette.yellow,
  palette.yellow,
  palette.orange,
  palette.orange,
][index];

const styles = {
  // The light behind the rings, always slowly rising or falling.
  glow: {
    ...centered,
    animation: `${breathe} 9s ease-in-out infinite alternate`,
    aspectRatio: '1',
    background: `radial-gradient(closest-side, ${palette.yellow}, ${alpha(palette.orange, 0.85)} 28%, ${alpha(palette.orange, 0.35)} 58%, ${alpha(palette.orange, 0)})`,
    width: { md: 'max(760px, 56vw)', xs: '520px' },

    [REDUCED_MOTION]: { animation: 'none' },
  },
  // Deep red in the far corner, warming toward the rings.
  root: {
    background: {
      md: `linear-gradient(100deg, #a3021b, ${palette.red} 46%, #e4291a)`,
      xs: `linear-gradient(170deg, #a3021b, ${palette.red} 50%, #e4291a)`,
    },
    inset: 0,
    overflow: 'hidden',
    pointerEvents: 'none',
    position: 'absolute',
    zIndex: -1,
  },
  ring: ({ index, size }: Ring) => ({
    ...centered,
    aspectRatio: '1',
    opacity: 0,
    transform: 'translate(-50%, -50%) scale(0.55)',
    transition: ['opacity', 'transform']
      .map((name) => `${name} ${BLOOM_MS}ms ${motion.easing.enter} ${index * BLOOM_STEP_MS}ms`)
      .join(', '),
    width: {
      md: `calc(${WIDEST.md} * ${size.toFixed(4)})`,
      xs: `calc(${WIDEST.xs} * ${size.toFixed(4)})`,
    },

    [IN_VIEW]: {
      opacity: 1,
      transform: 'translate(-50%, -50%)',
    },
    [REDUCED_MOTION]: {
      opacity: 1,
      transform: 'translate(-50%, -50%)',
      transition: 'none',
    },
  }),
  // Neighbors turn against each other, the outer ones slower.
  wheel: ({ index }: Ring) => ({
    animation: [
      `${turn} ${110 + (index * 26)}s linear infinite ${index % 2 ? 'reverse' : 'normal'}`,
      `${wave} ${WAVE_MS}ms ease-in-out ${index * WAVE_STEP_MS}ms infinite both`,
    ].join(', '),
    display: 'block',
    fill: 'none',
    height: '100%',
    stroke: strokeOf(index),
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    strokeWidth: 1.6 - (index * 0.16),
    width: '100%',

    [REDUCED_MOTION]: { animation: 'none', opacity: 0.8 },
  }),
};

export default styles;
