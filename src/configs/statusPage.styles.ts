import { BRACKETS, VIEW_BOX } from '../components/presentational/SiteLoader/brackets';
import {
  displayType, focusRing, fonts, layout, onPaper, palette, proseType, radii,
} from './designTokens';

/**
 * Selects the SDK's status page (a story or collection that couldn't load, or the site's own
 * error page) among a container's children: not the content itself, and not a loading page.
 */
export const STATUS_PAGE = '& > .MuiGrid-container:not(.StoriesAPICollection):not(:has([data-site-loader]))';

// The loader's wheel of brackets, standing still.
const WHEEL = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" fill="none" `,
  'stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4">',
  ...BRACKETS.map(({ angle, color, d }) => (
    `<path d="${d}" stroke="${color}" transform="rotate(${angle})"/>`
  )),
  '</svg>',
].join('');

/**
 * The status page in the site's dress: the wheel of brackets over a serif title, the message at
 * reading size and the site's red button. The SDK's backdrop icon gives way to the wheel.
 */
export const statusPage = {
  bgcolor: palette.paper,
  px: layout.gutter,
  rowGap: 0,

  '&::before': {
    aspectRatio: '1',
    background: `url("data:image/svg+xml,${encodeURIComponent(WHEEL)}") center / contain no-repeat`,
    content: '""',
    display: 'block',
    flex: '0 0 auto',
    mb: { md: 5, xs: 4 },
    width: { md: 112, xs: 92 },
  },
  '& > .MuiDivider-root, & > .MuiGrid-root:has(> .MuiSvgIcon-root)': {
    display: 'none',
  },
  '& .MuiButton-root': {
    bgcolor: palette.red,
    borderRadius: radii.sm,
    boxShadow: 'none',
    color: palette.paper,
    fontFamily: fonts.text,
    fontSize: '1.0625rem',
    fontWeight: 700,
    mt: 4,
    px: 3,
    py: 1.25,
    textTransform: 'none',

    '&:focus-visible': focusRing(),
    '&:hover': {
      bgcolor: palette.redDeep,
      boxShadow: 'none',
    },
  },
  '& .MuiTypography-h3': {
    ...displayType,
    color: palette.ink,
    fontSize: { md: '3.5rem', xs: '2.5rem' },
  },
  '& .MuiTypography-subtitle1': {
    ...proseType,
    color: onPaper.muted,
    maxWidth: '30em',
    mt: 2,
    mx: 'auto',
  },
} as const;
