import {
  IN_VIEW, motion, REDUCED_MOTION, visuallyHidden,
} from '../../../configs/designTokens';

const ROLL_MS = 2200;
// Later digits settle later, so the number lands from left to right.
const STEP_MS = 70;

// The window a digit rolls in: taller than the figures, so none is cut.
const WINDOW = '1.16em';

const styles = {
  digit: {
    display: 'inline-block',
    height: WINDOW,
    maskImage: 'linear-gradient(transparent, #000 14%, #000 86%, transparent)',
    overflow: 'hidden',
    verticalAlign: 'top',
  },
  // After the last digit lands.
  plus: (position: number) => ({
    display: 'inline-block',
    lineHeight: WINDOW,
    marginInlineStart: '0.04em',
    opacity: 0,
    transform: 'scale(0.4) rotate(-90deg)',
    transition: ['opacity', 'transform']
      .map((name) => `${name} 700ms ${motion.easing.enter} ${ROLL_MS + (position * STEP_MS) - 500}ms`)
      .join(', '),

    [IN_VIEW]: { opacity: 1, transform: 'none' },
    [REDUCED_MOTION]: { opacity: 1, transform: 'none', transition: 'none' },
  }),
  reel: (position: number, length: number) => ({
    display: 'block',
    transition: `transform ${ROLL_MS}ms ${motion.easing.enter} ${position * STEP_MS}ms`,

    '& > span': {
      display: 'block',
      height: WINDOW,
      lineHeight: WINDOW,
    },
    [IN_VIEW]: {
      transform: `translateY(calc(${WINDOW} * ${1 - length}))`,
    },
    [REDUCED_MOTION]: {
      transform: `translateY(calc(${WINDOW} * ${1 - length}))`,
      transition: 'none',
    },
  }),
  separator: {
    display: 'inline-block',
    lineHeight: WINDOW,
  },
  text: visuallyHidden,
};

export default styles;
