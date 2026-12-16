import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { use } from 'react';
import { Link } from 'react-router';
import { useLocale } from 'react-stories-api';

import useStore from '../../../hooks/useStore';
import { formatStoryCount } from '../../../utils/format';
import CollectionContext from '../../containers/CollectionSection/CollectionContext';
import styles from './CollectionHeaderTitle.styles';

/**
 * The line of a collection's header the site adds: how many stories it holds and, on the home
 * page, the way to the collection's own page.
 */
const CollectionHeaderTitle = observer(() => {
  const { t } = useLocale();
  const { nav } = useStore();
  const context = use(CollectionContext);
  if (!context) {
    return null;
  }
  const listing = nav.orderedCollections
    ?.find(({ collectionId }) => collectionId === context.collectionId);
  return (
    <Box sx={styles.root}>
      {context.hasPageLink ? (
        <Box component={Link} sx={styles.link} to={nav.getCollectionPath(context.collectionId)}>
          {t('collection.view')}
          <Box aria-hidden component="span" sx={styles.arrow}>→</Box>
        </Box>
      ) : null}
      <Box component="span" sx={styles.count}>
        {formatStoryCount(t, listing?.collection.total_stories_count)}
      </Box>
    </Box>
  );
});

export default CollectionHeaderTitle;
