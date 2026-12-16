import {
  focusRing, layout, onPaper, palette,
} from '../../../configs/designTokens';

const styles = {
  credit: {
    color: onPaper.muted,
    fontSize: '1rem',
    lineHeight: 1.5,
    m: 0,
    mt: { md: 6, xs: 5 },

    '& a': {
      '&&&': { color: palette.ink },
      '&:hover': { color: palette.red },
    },
  },
  logo: {
    display: 'block',
    height: { md: 44, xs: 38 },
    maxWidth: '100%',
    objectFit: 'contain',
    width: 'auto',
  },
  logoLink: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    minHeight: 56,

    '&:focus-visible': focusRing(palette.red, '4px'),
  },
  logos: {
    alignItems: 'center',
    columnGap: { md: 7, xs: 4 },
    display: { md: 'flex', xs: 'grid' },
    flexWrap: 'wrap',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    justifyContent: 'center',
    listStyle: 'none',
    m: 0,
    p: 0,
    rowGap: 3,
  },
  // Its own line at the top, clear of anything floating over the bottom of the window.
  poweredBy: {
    mb: { md: 5, xs: 4 },

    // The logo's two sparks, on the book and over the wordmark; the SDK has no prop for them.
    '& svg > g > path:last-of-type, & svg > g > g > path:last-of-type': {
      fill: palette.yellow,
    },
  },
  root: {
    bgcolor: palette.paperDeep,
    boxSizing: 'border-box',
    px: layout.gutter,
    py: { md: 8, xs: 6 },
    textAlign: 'center',
  },
};

export default styles;
