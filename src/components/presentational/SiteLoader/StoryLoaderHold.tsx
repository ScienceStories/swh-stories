import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { useLocale } from 'react-stories-api';

import { loaderHandoffStore } from '../../../state/loaderHandoffStore';
import SiteLoader from './SiteLoader';
import styles from './SiteLoader.styles';

/**
 * The story loader's drawing, kept over the window after the SDK has shown the story, until the
 * wheel is whole; then it fades off. Mounted once, beside the router.
 */
const StoryLoaderHold = observer(() => {
  const { t } = useLocale();
  const { phase } = loaderHandoffStore;
  if (phase === 'idle') {
    return null;
  }
  return (
    <Box
      aria-hidden
      sx={styles.hold(phase === 'leaving')}
    >
      <SiteLoader
        isHeld
        kind="story"
        label={t('loader.story')}
      />
    </Box>
  );
});

export default StoryLoaderHold;
