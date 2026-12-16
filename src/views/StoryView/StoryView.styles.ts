import { clearThroughFrost, fonts, visuallyHidden } from '../../configs/designTokens';
import { STATUS_PAGE, statusPage } from '../../configs/statusPage.styles';

// The story itself, not a loading page the SDK may still be showing in its place.
const STORY = '& > :not(h1):not(:has([data-site-loader]))';

const styles = {
  heading: visuallyHidden,
  // As its loader leaves, the story comes into focus through glass; under a held drawing it waits
  // at the frost until the drawing starts to fade.
  root: (isRevealing: boolean, isWaiting: boolean) => ({
    height: '100vh',
    position: 'relative',

    h6: {
      fontFamily: fonts.display,
    },
    [STORY]: isRevealing ? clearThroughFrost(isWaiting) : {},
    [STATUS_PAGE]: statusPage,
  }),
};

export default styles;
