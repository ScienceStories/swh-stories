import type { StoryBrandingLayout } from 'react-stories-api';

import {
  displayType, focusRing, fonts, onPaper, palette, quick,
} from '../../../configs/designTokens';

const styles = {
  // The collection's name is the way back to it: an arrow that steps back on hover.
  backLink: {
    alignItems: 'center',
    display: 'flex',
    fontFamily: fonts.text,
    fontSize: '1rem',
    fontWeight: 500,
    gap: 0.75,
    lineHeight: 1.2,
    minHeight: 44,
    minWidth: 0,
    textDecoration: 'none',

    '& svg': {
      color: palette.red,
      flex: '0 0 auto',
      fontSize: 18,
      transition: `transform ${quick}`,
    },
    '&&&': { color: onPaper.text },
    '&&&:hover': { color: palette.ink },
    '&:focus-visible': focusRing(palette.red, '2px'),
    '&:hover svg': { transform: 'translateX(-3px)' },
  },
  // The SDK stretches every image in its sidebar to full width, through a selector that outranks
  // one class.
  logo: {
    display: 'block',

    '&&': {
      height: 30,
      maxWidth: 'none',
      width: 'auto',
    },
  },
  // In the sidebar, ruled off from the story's title as the title is from its moments; on the
  // phone's sheet, one row: home at one end, the way back at the other.
  root: (layout: StoryBrandingLayout) => ({
    borderBottom: `1px solid ${onPaper.hairline}`,
    ...(layout === 'mobile'
      ? {
        alignItems: 'center',
        display: 'flex',
        gap: 2,
        justifyContent: 'space-between',
        pb: 0.5,
      }
      : {
        mb: 1.5, mx: 1, pb: 0.5, pt: 1, px: 1,
      }),
  }),
  wordmark: {
    ...displayType,
    fontSize: '1.375rem',
    letterSpacing: '-0.01em',
    whiteSpace: 'nowrap',
  },
  wordmarkLink: {
    alignItems: 'center',
    display: 'inline-flex',
    flex: '0 0 auto',
    gap: 1.25,
    minHeight: 44,
    textDecoration: 'none',

    '&&&': { color: palette.ink },
    '&:focus-visible': focusRing(palette.red, '2px'),
  },
};

export default styles;
