import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { useCollections } from 'react-stories-api';

import CollectionSection from '../../components/containers/CollectionSection/CollectionSection';
import OtherCollections from '../../components/containers/OtherCollections/OtherCollections';
import AppLayout from '../../components/layout/AppLayout/AppLayout';
import { CollectionLoaderIcon } from '../../components/presentational/SiteLoader/LoaderIcons';
import { collectionDescription, formatPageTitle, HOME_TITLE } from '../../configs/seo';
import { COLLECTION_SECTION_CACHE_KEY } from '../../constants';
import useCollectionRoute from '../../hooks/useCollectionRoute';
import useStore from '../../hooks/useStore';
import { loaderHandoffStore } from '../../state/loaderHandoffStore';
import ErrorView from '../ErrorView/ErrorView';
import styles from './CollectionView.styles';

const CollectionView = observer(() => {
  const { data } = useStore();
  const {
    collectionId, collectionName, isKnown, isPending, slug,
  } = useCollectionRoute();
  const programs = useCollections()
    .getCollection(Number(collectionId), COLLECTION_SECTION_CACHE_KEY)
    ?.stories.map(({ label }) => label);
  // The same title the SDK gives the tab once the collection loads (`collectionPageTitle`).
  const meta = {
    description: collectionName ? collectionDescription(collectionName, programs) : undefined,
    isIndexed: isKnown || isPending,
    path: slug ? `/${slug}` : undefined,
    title: collectionName ? formatPageTitle(collectionName) : HOME_TITLE,
  };

  // The collections couldn't be loaded, or they were and this isn't one of them.
  if (!isKnown && !isPending) {
    return <ErrorView kind={data.orderedCollectionsState.error ? 'default' : 'collection'} />;
  }

  return (
    <AppLayout
      key={collectionId}
      hasScrollRestored
      meta={meta}
    >
      <Box sx={styles.root}>
        {/* The page's one h1, for search and screen readers; the collection's title is an h2. */}
        {collectionName ? <Box component="h1" sx={styles.heading}>{collectionName}</Box> : null}
        <Box sx={styles.collection(loaderHandoffStore.revealing === 'collection')}>
          {collectionId
            ? <CollectionSection collectionId={collectionId} />
            : <CollectionLoaderIcon />}
        </Box>
        {collectionId ? <OtherCollections collectionId={collectionId} /> : null}
      </Box>
    </AppLayout>
  );
});

export default CollectionView;
