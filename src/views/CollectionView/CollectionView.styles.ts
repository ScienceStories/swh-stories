import { collectionHeader } from '../../configs/collection.styles';
import { clearThroughFrost, layout, visuallyHidden } from '../../configs/designTokens';
import { STATUS_PAGE, statusPage } from '../../configs/statusPage.styles';
import { storyCards } from '../../configs/storyCards.styles';

const styles = {
  // The collection's box, which its loading page fills. As that leaves, the collection comes into
  // focus through glass.
  collection: (isRevealing: boolean) => ({
    ...collectionHeader,
    ...storyCards,
    minHeight: { md: 'calc(100vh - 220px)', xs: 'calc(100vh - 160px)' },
    position: 'relative',

    '& .StoriesAPICollection': {
      display: 'block',
      m: 0,
      width: '100%',
      ...(isRevealing ? clearThroughFrost(false) : {}),
    },
    '& .StoriesAPICollection > *': {
      maxWidth: 'none',
      p: 0,
      width: '100%',
    },
    '& .StoriesAPICollection > :first-of-type': { mb: { md: 8, xs: 5 } },
    '& .StoriesAPICollectionHeader .MuiTypography-h2': {
      ...collectionHeader['& .StoriesAPICollectionHeader .MuiTypography-h2'],
      fontSize: { md: 'min(8.4vw, 8rem)', xs: 'min(14vw, 4.5rem)' },
      letterSpacing: '-0.03em',
    },
    [STATUS_PAGE]: statusPage,
  }),
  heading: visuallyHidden,
  root: {
    boxSizing: 'border-box',
    maxWidth: layout.contentMaxWidth,
    mx: 'auto',
    pb: { md: 12, xs: 8 },
    pt: { md: `${layout.barHeight.md + 56}px`, xs: `${layout.barHeight.xs + 32}px` },
    px: layout.gutter,
    width: '100%',
  },
};

export default styles;
