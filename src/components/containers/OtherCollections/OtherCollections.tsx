import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { Link } from 'react-router';
import { useLocale } from 'react-stories-api';

import useStore from '../../../hooks/useStore';
import { formatStoryCount } from '../../../utils/format';
import styles from './OtherCollections.styles';

interface Props {
  readonly collectionId: string;
}

/** The way on from a collection: the site's other ones. */
const OtherCollections = observer(({ collectionId }: Props) => {
  const { t } = useLocale();
  const { nav } = useStore();
  const others = nav.orderedCollections?.filter((item) => item.collectionId !== collectionId);
  if (!others?.length) {
    return null;
  }
  return (
    <Box component="nav" sx={styles.root}>
      <Box component="h2" sx={styles.heading}>{t('collection.others')}</Box>
      <Box component="ul" sx={styles.list}>
        {others.map((item) => (
          <li key={item.collectionId}>
            <Box component={Link} sx={styles.link} to={nav.getCollectionPath(item.collectionId)}>
              {item.collection.name}
              <Box component="span" sx={styles.count}>
                {formatStoryCount(t, item.collection.total_stories_count)}
              </Box>
              <Box aria-hidden component="span" sx={styles.arrow}>→</Box>
            </Box>
          </li>
        ))}
      </Box>
    </Box>
  );
});

export default OtherCollections;
