import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import { Collection, StoriesAPICollection } from 'react-stories-api';

import { COLLECTION_SECTION_CACHE_KEY } from '../../../constants';
import useStore from '../../../hooks/useStore';
import CollectionHeaderTitle from '../../presentational/CollectionHeaderTitle/CollectionHeaderTitle';
import { CollectionLoaderIcon } from '../../presentational/SiteLoader/LoaderIcons';
import StatusMessage from '../../presentational/StatusMessage/StatusMessage';
import CollectionContext from './CollectionContext';

interface Props {
  readonly collectionId: string;
  /** Whether the header links on to the collection's own page. */
  readonly hasPageLink?: boolean;
}

const collectionSlots = {
  CollectionHeaderTitle,
};

/** A collection as the SDK lays it out, from the Stories API or from the published bucket. */
const CollectionSection = observer(({ collectionId, hasPageLink = false }: Props) => {
  const { contentSourceIsAPI, contentSourceIsBucket, data } = useStore();
  const context = useMemo(() => ({ collectionId, hasPageLink }), [collectionId, hasPageLink]);

  useEffect(() => {
    if (!contentSourceIsBucket) {
      return;
    }

    data.loadCollectionManifest(collectionId).catch(() => undefined);
  }, [collectionId, contentSourceIsBucket, data, data.previewEnabled]);

  if (contentSourceIsAPI) {
    return (
      <CollectionContext value={context}>
        <StoriesAPICollection
          cacheKey={COLLECTION_SECTION_CACHE_KEY}
          collectionId={Number(collectionId)}
          // On the home page the SDK would put a collection's name in the tab's title.
          connectRouter={!hasPageLink}
          layout="minimal"
          showStoriesListHeader={false}
          showStoryId
          slots={collectionSlots}
        />
      </CollectionContext>
    );
  }

  const { data: manifest, error } = data.getCollectionManifestState(collectionId);
  if (error) {
    return <StatusMessage message={error.message} />;
  }
  if (!manifest) {
    return <CollectionLoaderIcon />;
  }
  return (
    <CollectionContext value={context}>
      <Collection
        collection={manifest.collection}
        layout="minimal"
        showStoriesListHeader={false}
        showStoryId
        slots={collectionSlots}
      />
    </CollectionContext>
  );
});

export default CollectionSection;
