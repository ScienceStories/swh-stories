import { alpha } from '@mui/material/styles';

import {
  codeLabel,
  displayType,
  fonts,
  motion,
  onInk,
  onPaper,
  overlayArrive,
  overlayBackdrop,
  overlayPanel,
  palette,
  radii,
  REDUCED_MOTION,
} from '../../../configs/designTokens';

// The glass gathers quickly, so typing can start at once, and clears a little slower.
export const TRANSITION_DURATION = { enter: 300, exit: 400 } as const;

const oneLine = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const;

const thumbnail = {
  aspectRatio: '4 / 3',
  borderRadius: radii.sm,
  boxSizing: 'border-box',
  width: '100%',
} as const;

const styles = {
  backdrop: overlayBackdrop,
  close: {
    color: onPaper.muted,
    flex: '0 0 auto',
    height: 44,
    marginInlineEnd: -1.25,
    width: 44,

    '&:focus-visible': { outline: `2px solid ${palette.red}` },
    '&:hover': { color: palette.ink },
  },
  // Set high in the window, where the eye already is after reaching for the header.
  container: {
    alignItems: 'flex-start',
  },
  field: {
    alignItems: 'center',
    borderBottom: `1px solid ${onPaper.hairline}`,
    display: 'flex',
    flex: '0 0 auto',
    gap: { sm: 2, xs: 1.25 },
    px: { sm: 3.5, xs: 2 },
    py: { sm: 2, xs: 1 },
  },
  hints: {
    ...codeLabel,
    borderTop: `1px solid ${onPaper.hairline}`,
    color: onPaper.muted,
    display: 'flex',
    flex: '0 0 auto',
    gap: 3,
    px: 3.5,
    py: 1.5,

    '& kbd': {
      color: palette.ink,
      fontFamily: fonts.code,
      mr: 0.75,
    },
    '@media (pointer: coarse)': {
      display: 'none',
    },
  },
  icon: {
    color: palette.red,
    flex: '0 0 auto',
    fontSize: { sm: 28, xs: 24 },
  },
  input: {
    ...displayType,
    color: palette.ink,
    flex: '1 1 auto',
    fontSize: { sm: '2rem', xs: '1.5rem' },
    lineHeight: 1.2,

    '& input': {
      p: 0,

      '&::-webkit-search-cancel-button': { display: 'none' },
      '&::placeholder': { color: onPaper.muted, opacity: 0.75 },
    },
  },
  list: {
    flex: '1 1 auto',
    listStyle: 'none',
    m: 0,
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    p: 1,
  },
  message: {
    color: onPaper.muted,
    fontSize: '1.125rem',
    m: 0,
    px: { sm: 3.5, xs: 2 },
    py: 4,
  },
  option: (isActive: boolean) => ({
    alignItems: 'center',
    bgcolor: isActive ? alpha(palette.ink, 0.07) : 'transparent',
    borderRadius: radii.sm,
    columnGap: 2,
    cursor: 'pointer',
    display: 'grid',
    gridTemplateColumns: { sm: '72px minmax(0, 1fr) auto', xs: '64px minmax(0, 1fr)' },
    px: { sm: 2.5, xs: 1 },
    py: 1,
    scrollMarginBlock: 8,
  }),
  optionCollection: {
    ...codeLabel,
    color: onPaper.muted,
    display: { sm: 'block', xs: 'none' },
  },
  optionDescription: {
    ...oneLine,
    color: onPaper.muted,
    display: 'block',
    fontFamily: fonts.text,
    fontSize: '1rem',
    lineHeight: 1.35,
  },
  // Whole on a light mat, as on the cards: some of the pictures are dark logos on no ground.
  optionImage: {
    ...thumbnail,
    bgcolor: palette.paper,
    display: 'block',
    objectFit: 'contain',
    p: '2px',
  },
  optionImageBlank: {
    ...thumbnail,
    alignItems: 'center',
    bgcolor: palette.ink,
    color: onInk.muted,
    display: 'flex',
    fontFamily: fonts.code,
    justifyContent: 'center',
  },
  optionLabel: {
    ...displayType,
    ...oneLine,
    display: 'block',
    fontSize: '1.3125rem',
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
  },
  optionText: {
    minWidth: 0,
  },
  paper: {
    ...overlayPanel,
    animation: `${overlayArrive} 600ms ${motion.easing.enter} backwards`,
    display: 'flex',
    flexDirection: 'column',
    m: { sm: 4, xs: 1.5 },
    maxHeight: { sm: '76vh', xs: 'calc(100dvh - 24px)' },
    maxWidth: 760,
    mt: { sm: '11vh', xs: 1.5 },
    overflow: 'hidden',
    width: { sm: 'calc(100% - 64px)', xs: 'calc(100% - 24px)' },

    [REDUCED_MOTION]: { animation: 'none' },
  },
};

export default styles;
