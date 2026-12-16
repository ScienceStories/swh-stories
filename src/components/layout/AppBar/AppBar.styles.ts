import { alpha } from '@mui/material/styles';

import {
  codeLabel,
  displayType,
  fonts,
  layout,
  motion,
  onInk,
  onPaper,
  overlayPanel,
  palette,
  quick,
  radii,
} from '../../../configs/designTokens';

// The narrowest phones keep the mark and drop the name beside it.
const NARROW = '@media (max-width: 359.95px)';
const toneChange = `400ms ${motion.easing.enter}`;

// Over the home page's opening the bar's far end lies on the ink. Phones have no ink behind it.
const onGround = (isOverHero: boolean, light: string, dark: string) => ({
  md: isOverHero ? light : dark,
  xs: dark,
});

const barFocusRing = (isOverHero: boolean) => ({
  outline: '2px solid',
  outlineColor: onGround(isOverHero, palette.yellow, palette.red),
  outlineOffset: '2px',
});

const item = (isOverHero: boolean) => ({
  '&&&': {
    color: onGround(isOverHero, onInk.text, onPaper.text),
  },
  '&&&:hover, &&&[aria-expanded="true"]': {
    bgcolor: onGround(isOverHero, alpha(palette.paper, 0.12), alpha(palette.ink, 0.06)),
    color: onGround(isOverHero, palette.paper, palette.ink),
  },
  '&:focus-visible': barFocusRing(isOverHero),
});

const styles = {
  badge: {
    ...codeLabel,
    bgcolor: palette.yellow,
    borderRadius: radii.sm,
    color: palette.ink,
    lineHeight: 1,
    px: 0.75,
    py: 0.5,
  },
  content: {
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    gap: { md: 1, xs: 0.5 },
    height: layout.barHeight,
    maxWidth: layout.contentMaxWidth,
    mx: 'auto',
    px: layout.gutter,
    width: '100%',
  },
  link: (isOverHero: boolean) => ({
    borderRadius: radii.sm,
    fontFamily: fonts.text,
    fontSize: '1.0625rem',
    fontWeight: 500,
    letterSpacing: 0,
    lineHeight: 1,
    minHeight: 44,
    minWidth: 0,
    px: 1.5,
    textTransform: 'none',
    transition: `background-color ${quick}, color ${toneChange}`,
    whiteSpace: 'nowrap',

    '& .MuiButton-endIcon': { marginInlineStart: 0.25 },
    ...item(isOverHero),
  }),
  linkAbout: {
    display: { sm: 'inline-flex', xs: 'none' },
  },
  logo: {
    display: 'block',
    height: { md: 34, xs: 30 },
    width: 'auto',
  },
  menuCount: {
    ...codeLabel,
    color: onPaper.muted,
    marginInlineStart: 'auto',
  },
  menuItem: {
    alignItems: 'baseline',
    borderRadius: radii.sm,
    display: 'flex',
    gap: 1.25,
    minHeight: 52,
    px: 1.5,
    py: 1.25,

    '&&&': { color: palette.ink },
    '&.active': { boxShadow: `inset 2px 0 ${palette.red}` },
    '&.Mui-focusVisible, &:hover': { bgcolor: alpha(palette.ink, 0.06) },
  },
  menuName: {
    ...displayType,
    fontSize: '1.375rem',
    letterSpacing: '-0.01em',
    lineHeight: 1.2,
  },
  menuPaper: {
    ...overlayPanel,
    boxShadow: `0 24px 60px ${alpha(palette.ink, 0.24)}`,
    minWidth: 320,
    mt: 1,
    px: 1,
  },
  previewChip: {
    borderRadius: radii.sm,
    fontWeight: 700,
    marginInlineStart: 1,
  },
  root: (isOverHero: boolean) => ({
    bgcolor: 'transparent',
    isolation: 'isolate',

    '&::after': {
      backdropFilter: 'saturate(180%) blur(20px)',
      bgcolor: alpha(palette.paper, 0.86),
      borderBottom: `1px solid ${onPaper.hairline}`,
      content: '""',
      inset: 0,
      opacity: isOverHero ? 0 : 1,
      position: 'absolute',
      transition: `opacity ${toneChange}`,
      WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      zIndex: -1,
    },
  }),
  search: (isOverHero: boolean) => ({
    borderRadius: radii.sm,
    height: 44,
    marginInlineEnd: -1.25,
    transition: `background-color ${quick}, color ${toneChange}`,
    width: 44,
    ...item(isOverHero),
  }),
  wordmark: {
    ...displayType,
    fontSize: { md: '1.5rem', xs: '1.3125rem' },
    letterSpacing: '-0.01em',
    whiteSpace: 'nowrap',

    [NARROW]: { display: 'none' },
  },
  wordmarkLink: {
    alignItems: 'center',
    display: 'inline-flex',
    gap: 1.25,
    marginInlineEnd: 'auto',
    minHeight: 44,
    textDecoration: 'none',

    '&&&': { color: palette.ink },
    '&:focus-visible': barFocusRing(false),
  },
};

export default styles;
