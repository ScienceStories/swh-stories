import {
  codeLabel, displayType, onPaper, palette, radii,
} from './designTokens';

/**
 * The SDK's collection header in the site's type: the name in the serif, who presents it, then the
 * site's own line (a slot, which the SDK puts first) with the collection's badge at its end.
 */
export const collectionHeader = {
  // The SDK's box around the name, its badge and the slot gives them up to the header's own row,
  // so they can follow the description.
  '& .StoriesAPICollectionHeader .BoundActions': {
    position: 'absolute',
  },
  '& .StoriesAPICollectionHeader .MuiBox-root:has(> .MuiBox-root > h2)': {
    alignItems: 'center',
    columnGap: 2.5,
    display: 'flex',
    flexWrap: 'wrap',
    p: 0,
    rowGap: { md: 3, xs: 2 },

    '& > .MuiGrid-container': { flexBasis: '100%', m: 0 },
  },
  '& .StoriesAPICollectionHeader .MuiBox-root:has(> h2)': {
    display: 'contents',

    '& > .MuiBox-root:first-of-type': { order: 1 },
    '& > .typography-badge': { m: 0, order: 2 },
  },
  '& .StoriesAPICollectionHeader .MuiTypography-h2': {
    ...displayType,
    color: palette.ink,
    flexBasis: '100%',
    m: 0,
    p: 0,
  },
  '& .typography-badge': {
    ...codeLabel,
    bgcolor: palette.yellow,
    borderRadius: radii.sm,
    color: palette.ink,
    letterSpacing: 0,
    lineHeight: 1,
    px: 0.75,
    py: 0.5,
    textTransform: 'none',
    verticalAlign: 'middle',

    '& .MuiTypography-root': {
      font: 'inherit',
      letterSpacing: 0,
      lineHeight: 1,
      m: 0,
      p: 0,
      textTransform: 'none',
    },
  },
  // The partners' logos, from the collection's own description, which sets its own margins.
  '& .StoriesAPICollectionHeader div[style]': {
    color: onPaper.muted,
    flexWrap: 'wrap',
    fontSize: { md: '1.125rem !important', xs: '1.0625rem !important' },
    marginTop: '0 !important',
    rowGap: 1,
  },
} as const;
