import { alpha } from '@mui/material/styles';

import {
  codeLabel, displayType, focusRing, fonts, layout, motion, palette, proseType,
} from '../../../configs/designTokens';

const onRed = alpha(palette.paper, 0.35);

const styles = {
  content: {
    boxSizing: 'border-box',
    maxWidth: layout.contentMaxWidth,
    mx: 'auto',
    px: layout.gutter,
    pb: { md: 9, xs: 20 },
    pt: { md: 10, xs: 8 },
  },
  // The number over what it counts, though the list names it first.
  count: {
    display: 'flex',
    flexDirection: 'column-reverse',
  },
  countLabel: {
    fontFamily: fonts.text,
    fontSize: { md: '1.375rem', xs: '1.125rem' },
    m: 0,
  },
  countValue: {
    ...displayType,
    fontSize: { md: 'min(8.9vw, 8.5rem)', xs: 'min(12.6vw, 6rem)' },
    fontVariantNumeric: 'lining-nums tabular-nums',
    letterSpacing: '-0.035em',
    m: 0,
    marginInlineStart: '-0.03em',
    whiteSpace: 'nowrap',
  },
  counts: {
    display: 'grid',
    m: 0,
    mt: { md: 6, xs: 5 },
    rowGap: { md: 2.5, xs: 3 },
  },
  date: {
    ...codeLabel,
    m: 0,
    mt: 4,
  },
  intro: {
    maxWidth: 620,
  },
  link: {
    borderBottom: `1px solid ${onRed}`,
    fontSize: '1.125rem',
    fontWeight: 700,
    pb: 0.25,
    textDecoration: 'none',
    transition: `border-color ${motion.duration.fast}ms`,

    '&&&': { color: palette.paper },
    '&:focus-visible': focusRing(palette.paper, '4px'),
    '&:hover': { borderColor: palette.paper },
  },
  links: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 3,
    mt: 3,
  },
  // The plain red is what shows should the ground behind it fail to.
  root: {
    bgcolor: palette.red,
    color: palette.paper,
    isolation: 'isolate',
    position: 'relative',
  },
  text: {
    ...proseType,
    m: 0,
    mt: 3,
  },
  title: {
    ...displayType,
    fontSize: { md: 'clamp(3rem, 5.4vw, 5rem)', xs: '2.75rem' },
    m: 0,
  },
};

export default styles;
