import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import type { MouseEvent } from 'react';
import { useLocale } from 'react-stories-api';

import { HOME_DESCRIPTION } from '../../../configs/seo';
import { APP_NAME, COLLECTIONS_ANCHOR, Images } from '../../../constants';
import { getScrollBehavior } from '../../../utils/motion';
import CodePlate from '../../presentational/CodePlate/CodePlate';
import styles from './HomeHero.styles';

const scrollToCollections = (event: MouseEvent) => {
  const target = document.getElementById(COLLECTIONS_ANCHOR);
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: getScrollBehavior() });
};

/**
 * The home page's opening: the site's name across a window split between paper and ink, what the
 * site is on the paper, and the programs' own source code on the ink.
 */
const HomeHero = observer(() => {
  const { t } = useLocale();
  return (
    <Box component="section" data-home-hero sx={styles.root}>
      <Box aria-hidden sx={styles.ink} />
      <Box component="h1" sx={styles.title}>{APP_NAME}</Box>
      <Box sx={styles.columns}>
        <Box sx={styles.intro}>
          <Box alt="Software Heritage" component="img" src={Images.swh} sx={styles.logo} />
          <Box component="p" sx={styles.lede}>{HOME_DESCRIPTION}</Box>
          <div>
            <Box
              component="a"
              href={`#${COLLECTIONS_ANCHOR}`}
              onClick={scrollToCollections}
              sx={styles.action}
            >
              {t('hero.collections')}
            </Box>
          </div>
        </Box>
        <Box sx={styles.plate}>
          <CodePlate />
        </Box>
      </Box>
    </Box>
  );
});

export default HomeHero;
