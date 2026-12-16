import {
  codeLabel, focusRing, onPaper, palette, quick, REDUCED_MOTION,
} from '../../../configs/designTokens';

const styles = {
  arrow: {
    display: 'inline-block',
    marginInlineStart: '0.4em',
    transition: `transform ${quick}`,

    [REDUCED_MOTION]: { transition: 'none' },
  },
  count: {
    ...codeLabel,
    color: onPaper.muted,
    fontSize: '0.8125rem',
  },
  link: {
    fontSize: '1.0625rem',
    fontWeight: 700,
    textDecoration: 'none',

    '&&&': { color: palette.red },
    '&&&:hover': { color: palette.redDeep },
    '&:focus-visible': focusRing(),
    '&:hover > span': { transform: 'translateX(4px)' },
  },
  root: {
    alignItems: 'baseline',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2.5,
  },
};

export default styles;
