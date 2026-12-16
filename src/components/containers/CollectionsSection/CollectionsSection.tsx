import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { useLocale } from 'react-stories-api';

import { COLLECTIONS_ANCHOR } from '../../../constants';
import useStore from '../../../hooks/useStore';
import StatusMessage from '../../presentational/StatusMessage/StatusMessage';
import CollectionSection from '../CollectionSection/CollectionSection';
import styles from './CollectionsSection.styles';

/** Every collection on the home page, each as a chapter. */
const CollectionsSection = observer(() => {
  const { t } = useLocale();
  const { data: collectionIds, error } = useStore().data.collections;

  return (
    <Box component="section" id={COLLECTIONS_ANCHOR} sx={styles.root}>
      {error ? <StatusMessage message={t('collection.loadFailed')} /> : null}
      {collectionIds?.map((collectionId) => (
        <Box key={collectionId} component="article" sx={styles.chapter}>
          <CollectionSection collectionId={collectionId} hasPageLink />
        </Box>
      ))}
      {!error && !collectionIds ? <Box sx={styles.chapter} /> : null}
    </Box>
  );
});

export default CollectionsSection;
