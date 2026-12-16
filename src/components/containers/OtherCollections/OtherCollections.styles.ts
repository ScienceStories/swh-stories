import {
  codeLabel, displayType, focusRing, onPaper, overline, palette, quick, REDUCED_MOTION,
} from '../../../configs/designTokens';

const styles = {
  arrow: {
    color: palette.red,
    marginInlineStart: 'auto',
    transition: `transform ${quick}`,

    [REDUCED_MOTION]: { transition: 'none' },
  },
  count: {
    ...codeLabel,
    color: onPaper.muted,
    whiteSpace: 'nowrap',
  },
  heading: {
    ...overline,
    color: onPaper.muted,
    m: 0,
    mb: 2,
  },
  link: {
    ...displayType,
    alignItems: 'baseline',
    borderTop: `1px solid ${onPaper.hairline}`,
    display: 'flex',
    fontSize: { md: '3rem', xs: '1.625rem' },
    gap: 2,
    py: { md: 3, xs: 2.5 },
    textDecoration: 'none',

    '&&&': { color: palette.ink },
    '&&&:hover': { color: palette.red },
    '&:focus-visible': focusRing(palette.red, '-2px'),
    '&:hover > span:last-of-type': { transform: 'translateX(6px)' },
  },
  list: {
    listStyle: 'none',
    m: 0,
    p: 0,
  },
  root: {
    mt: { md: 14, xs: 8 },
  },
};

export default styles;
