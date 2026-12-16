import {
  codeLabel,
  displayType,
  focusRing,
  fonts,
  motion,
  onInk,
  onPaper,
  palette,
  proseType,
  quick,
  radii,
  REDUCED_MOTION,
} from './designTokens';

const clampLines = (lines: number) => ({
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: lines,
});

// One picture shape for every card, so mixed screenshots, scans and logos line up.
const PICTURE_RATIO = '4 / 3';

// The first card of a row that holds exactly this many.
const firstOf = (count: number) => `& > div:first-of-type:nth-last-of-type(${count})`;

/**
 * The SDK's masonry laid out as a plain grid, filled without a gap for the sizes the collections
 * have: five cards as two over three, four as two over two, and any other number in threes.
 */
const cardsGrid = {
  columnGap: { md: 4, xs: 2 },
  display: 'grid',
  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
  height: 'auto !important',
  m: 0,
  rowGap: { md: 7, xs: 4 },
  width: '100%',

  '& > div': {
    gridColumn: { md: 'span 2', xs: 'span 3' },
    m: '0 !important',
    minWidth: 0,
    // The masonry numbers its columns; the collection's own order reads across the rows.
    order: '0 !important',
    width: 'auto !important',
  },
  // The card fills its cell: the SDK's padding around it goes.
  '& > div > div, & > div > div > div': {
    height: '100%',
    m: 0,
    p: 0,
  },
  '& > span': {
    display: 'none',
  },
  [`${firstOf(2)}, ${firstOf(2)} ~ div, ${firstOf(4)}, ${firstOf(4)} ~ div, ${firstOf(5)} + div`]: {
    gridColumn: 'span 3',
  },
  [firstOf(5)]: {
    gridColumn: { md: 'span 3', xs: 'span 6' },
  },
};

/**
 * The SDK's story cards as the site shows a program: its picture in one shape, its name in the
 * serif, a line on what it is, and its Wikidata number as the archive writes identifiers. The
 * whole card is the link. Spread into the `sx` of a box around a collection.
 */
export const storyCards = {
  '& .MuiGrid-root:has(> .MuiMasonry-root)': {
    m: 0,
    p: 0,
  },
  '& .MuiMasonry-root': cardsGrid,
  '& .story-card': {
    bgcolor: 'transparent',
    borderRadius: 0,
    boxShadow: 'none',
    color: palette.ink,
    m: 0,
    overflow: 'visible',
    width: '100%',
  },
  '& .story-card:hover, & .story-card:has(:focus-visible)': {
    boxShadow: 'none',
    transform: 'none',

    '& img': {
      transform: 'none',
    },
  },
  '& .story-card .MuiCardActionArea-focusHighlight, & .story-card .MuiCardActions-root': {
    display: 'none',
  },
  '& .story-card .MuiCardActionArea-root': {
    borderRadius: radii.sm,
    display: 'block',

    '&:focus-visible': focusRing(),
    // Only under a pointer: on a touch screen a tap would leave the card raised.
    '@media (hover: hover)': {
      '&:hover .MuiCardMedia-root, &:hover::before': {
        boxShadow: `0 14px 34px ${onPaper.hairline}`,
        transform: 'translateY(-4px)',
      },
      '&:hover .MuiTypography-h5': {
        textDecorationColor: palette.red,
      },
    },
  },
  '& .story-card .MuiCardContent-root': {
    display: 'flex',
    flexDirection: 'column',
    gap: 0.5,
    p: 0,
    pt: 2,
  },
  '& .story-card .MuiCardContent-root > span': {
    ...codeLabel,
    color: onPaper.muted,
    mt: 0.5,
  },
  // Mounted whole on a mat and never enlarged: the pictures are old screens, scans and logos, in
  // every shape and some of them small.
  '& .story-card .MuiCardMedia-root': {
    aspectRatio: PICTURE_RATIO,
    background: palette.paperDeep,
    borderRadius: radii.sm,
    boxSizing: 'border-box',
    display: 'block',
    height: 'auto',
    objectFit: 'scale-down',
    opacity: 1,
    p: '6%',
    transition: `box-shadow 400ms ${motion.easing.enter}, transform 400ms ${motion.easing.enter}`,
    width: '100%',
  },
  '& .story-card .MuiTypography-body2': {
    ...proseType,
    ...clampLines(3),
    color: onPaper.muted,
    fontSize: { md: '1.0625rem', xs: '1rem' },
    lineHeight: 1.35,
    m: 0,
  },
  '& .story-card .MuiTypography-caption': {
    ...codeLabel,
    color: onPaper.muted,
  },
  '& .story-card .MuiTypography-h5': {
    ...displayType,
    color: palette.ink,
    fontSize: { md: '1.75rem', xs: '1.375rem' },
    letterSpacing: '-0.01em',
    lineHeight: 1.15,
    m: 0,
    textDecorationColor: 'transparent',
    textDecorationLine: 'underline',
    textDecorationThickness: '2px',
    textUnderlineOffset: '0.18em',
    transition: `text-decoration-color ${quick}`,
  },
  // A program with no picture gets a blank code window.
  '& .story-card:not(:has(.MuiCardMedia-root)) .MuiCardActionArea-root::before': {
    alignItems: 'center',
    aspectRatio: PICTURE_RATIO,
    bgcolor: palette.ink,
    borderRadius: radii.sm,
    color: onInk.muted,
    content: '"( )"',
    display: 'flex',
    fontFamily: fonts.code,
    fontSize: { md: '3rem', xs: '2.25rem' },
    justifyContent: 'center',
    transition: `box-shadow 400ms ${motion.easing.enter}, transform 400ms ${motion.easing.enter}`,
  },

  [REDUCED_MOTION]: {
    '& .story-card .MuiCardActionArea-root:hover .MuiCardMedia-root, & .story-card .MuiCardActionArea-root:hover::before': {
      transform: 'none',
    },
  },
};
