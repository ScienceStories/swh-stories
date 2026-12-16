import { collectionHeader } from '../../../configs/collection.styles';
import { layout, onPaper } from '../../../configs/designTokens';
import { storyCards } from '../../../configs/storyCards.styles';

const styles = {
  // A collection as a chapter: its header stays at the left while its programs pass at the right.
  chapter: {
    ...collectionHeader,
    ...storyCards,
    borderTop: `1px solid ${onPaper.hairline}`,
    // Room for its loading page, and roughly its own height, so the page doesn't jump about.
    minHeight: { md: 720, xs: 560 },
    position: 'relative',
    py: { md: 10, xs: 6 },

    '&:first-of-type': { borderTop: 0 },
    '& .StoriesAPICollection': {
      display: 'grid',
      gap: { md: 6, xs: 4 },
      gridTemplateColumns: { md: 'minmax(0, 4fr) minmax(0, 8fr)', xs: 'minmax(0, 1fr)' },
      m: 0,
      width: '100%',
    },
    '& .StoriesAPICollection > *': {
      maxWidth: 'none',
      minWidth: 0,
      p: 0,
      width: '100%',
    },
    '& .StoriesAPICollection > :first-of-type': {
      alignSelf: 'start',
      position: { md: 'sticky', xs: 'static' },
      top: { md: layout.barHeight.md + 40 },
    },
    '& .StoriesAPICollectionHeader .MuiTypography-h2': {
      ...collectionHeader['& .StoriesAPICollectionHeader .MuiTypography-h2'],
      fontSize: { md: 'clamp(2.75rem, 4.4vw, 4rem)', xs: '2.75rem' },
    },
  },
  root: {
    maxWidth: layout.contentMaxWidth,
    mx: 'auto',
    px: layout.gutter,
    py: { md: 4, xs: 1 },
  },
};

export default styles;
