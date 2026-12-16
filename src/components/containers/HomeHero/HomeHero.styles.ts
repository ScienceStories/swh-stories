import { keyframes } from '@mui/material/styles';

import {
  displayType, focusRing, fonts, layout, motion, onPaper, palette, proseType, radii, REDUCED_MOTION,
} from '../../../configs/designTokens';

// The page column's edge, wider windows included.
const EDGE = `max(48px, calc((100vw - ${layout.contentMaxWidth}px) / 2 + 48px))`;
// As wide as the column allows, and no taller than leaves the code its room.
const TITLE_SIZE = 'min(14.6vw, 13.2rem, calc(33svh - 86px))';
// Where the paper ends and the ink begins: so many of the title's ems along it, which puts the
// cut through the same letter in every window.
const SEAM = `calc(${EDGE} + ${TITLE_SIZE} * 2.78)`;

const slideIn = keyframes`
  from { clip-path: inset(0 0 0 100%); }
  to { clip-path: inset(0); }
`;

const styles = {
  action: {
    border: `1px solid ${palette.ink}`,
    borderRadius: radii.sm,
    display: 'inline-block',
    fontFamily: fonts.text,
    fontSize: '1.0625rem',
    fontWeight: 700,
    lineHeight: 1.2,
    mt: { md: 4, xs: 3 },
    px: 2.5,
    py: 1.5,
    textDecoration: 'none',
    transition: `background-color ${motion.duration.fast}ms, color ${motion.duration.fast}ms`,

    '&&&': { color: palette.ink },
    '&&&:hover': { bgcolor: palette.ink, color: palette.paper },
    '&:focus-visible': focusRing(),
  },
  columns: {
    display: 'grid',
    flex: '1 1 auto',
    gridTemplateColumns: { md: `${SEAM} minmax(0, 1fr)`, xs: 'minmax(0, 1fr)' },
    minHeight: 0,
    position: 'relative',
  },
  // The dark half of the window. It slides in under the title, which turns white as it passes.
  ink: {
    animation: `${slideIn} 1100ms ${motion.easing.enter} 100ms both`,
    bgcolor: palette.ink,
    bottom: 0,
    display: { md: 'block', xs: 'none' },
    left: SEAM,
    position: 'absolute',
    right: 0,
    top: 0,

    [REDUCED_MOTION]: { animation: 'none' },
  },
  intro: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: { md: 'flex-end', xs: 'flex-start' },
    pb: 5,
    pl: { md: EDGE, xs: layout.gutter.xs },
    pr: { md: 6, xs: layout.gutter.xs },
    pt: { md: 0, xs: 2.5 },
  },
  lede: {
    ...proseType,
    color: onPaper.text,
    m: 0,
    maxWidth: '23em',
  },
  logo: {
    display: 'block',
    height: 'auto',
    mb: { md: 4, xs: 3 },
    width: { md: 196, xs: 156 },
  },
  plate: {
    display: 'grid',
    minHeight: 0,
    minWidth: 0,
    pl: { md: 6, xs: 0 },
    pr: { md: EDGE, xs: 0 },
  },
  root: {
    bgcolor: palette.paper,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    isolation: 'isolate',
    minHeight: { md: 'max(100svh, 700px)', xs: 0 },
    overflow: 'hidden',
    position: 'relative',
    pt: `${layout.barHeight.md}px`,
  },
  // One line across both halves: white, set by difference, so it prints dark on the paper and
  // light on the ink, changing in the middle of a letter.
  title: {
    ...displayType,
    // A warm white, so the cool ink it leaves on the dark half evens out to white.
    color: { md: '#fff7f3', xs: palette.ink },
    fontSize: { md: TITLE_SIZE, xs: 'min(21.5vw, 8rem)' },
    letterSpacing: '-0.035em',
    lineHeight: { md: 1.02, xs: 0.92 },
    m: 0,
    mb: { md: 1, xs: 0 },
    mixBlendMode: { md: 'difference', xs: 'normal' },
    pl: { md: `calc(${EDGE} - 0.04em)`, xs: layout.gutter.xs },
    pointerEvents: 'none',
    position: 'relative',
    pt: { md: 0, xs: 3 },
    whiteSpace: { md: 'nowrap', xs: 'normal' },
    zIndex: 1,
  },
};

export default styles;
