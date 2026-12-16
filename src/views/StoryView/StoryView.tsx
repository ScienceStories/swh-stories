import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { useParams } from 'react-router';
import {
  StoriesAPIStory, Story, type StoryBrandingLayout, useLocale, useStoriesAPI,
} from 'react-stories-api';

import AppLayout from '../../components/layout/AppLayout/AppLayout';
import { StoryLoaderIcon } from '../../components/presentational/SiteLoader/LoaderIcons';
import StorySidebarBranding from '../../components/presentational/StorySidebarBranding/StorySidebarBranding';
import {
  formatPageTitle, HOME_TITLE, storyDescription, truncateText,
} from '../../configs/seo';
import useCollectionRoute from '../../hooks/useCollectionRoute';
import useStore from '../../hooks/useStore';
import { loaderHandoffStore } from '../../state/loaderHandoffStore';
import ErrorView from '../ErrorView/ErrorView';
import styles from './StoryView.styles';

const StoryView = observer(() => {
  const { storyId } = useParams();
  const { t } = useLocale();
  const { contentSourceIsAPI, contentSourceIsBucket, data } = useStore();
  const {
    collectionId, collectionName: knownName, isKnown, isPending, slug,
  } = useCollectionRoute();
  const collectionName = knownName || collectionId || '';
  const { data: storyManifest, error } = data.getStoryManifestState(collectionId, storyId);

  // The SDK keeps a story's first branding while it loads, so hold the story until the collection's
  // name is known rather than showing its ID in the sidebar.
  const isNamePending = !knownName && data.orderedCollectionsState.loading;
  const apiStoryIsShown = Boolean(contentSourceIsAPI && collectionId && storyId) && !isNamePending;
  const bucketStoryIsShown = Boolean(storyManifest && contentSourceIsBucket) && !isNamePending;
  // Remounts the story when its collection's name arrives, for the same reason.
  const storyKey = `${collectionId}:${collectionName}`;

  const { stories } = useStoriesAPI();
  const apiStory = contentSourceIsAPI && storyId ? stories.getStory(storyId) : undefined;
  const shownStory = apiStory?.story ?? storyManifest ?? undefined;
  const storyFailed = Boolean(error) || Boolean(
    contentSourceIsAPI && storyId && stories.getStoryFetchStatus(storyId) === 'error',
  );
  // The same title the SDK gives the tab once the story loads (`storyPageTitle`).
  const meta = {
    description: shownStory?.description
      ? truncateText(storyDescription(shownStory.label, shownStory.description, collectionName))
      : undefined,
    image: shownStory?.image || undefined,
    isIndexed: !storyFailed,
    path: slug && storyId ? `/${slug}/${storyId}` : undefined,
    title: shownStory ? formatPageTitle(shownStory.label) : HOME_TITLE,
  };

  useEffect(() => {
    if (!contentSourceIsBucket || !collectionId || !storyId) {
      return;
    }

    data.loadStoryManifest(collectionId, storyId).catch(() => undefined);
  }, [collectionId, contentSourceIsBucket, data, data.previewEnabled, storyId]);

  useEffect(() => {
    if (!contentSourceIsBucket || !collectionId) {
      return;
    }

    data.loadCollectionManifest(collectionId).catch(() => undefined);
  }, [collectionId, contentSourceIsBucket, data, data.previewEnabled]);

  const collectionsFailed = Boolean(data.orderedCollectionsState.error) && !isKnown;
  if (collectionsFailed || (error && contentSourceIsBucket)) {
    return <ErrorView />;
  }
  if (!isKnown && !isPending) {
    return <ErrorView kind="page" />;
  }

  // Until the collection is found and, in bucket mode, the story's manifest has come.
  const isWaiting = isPending
    || isNamePending
    || (contentSourceIsBucket && !storyManifest);
  const renderBranding = (layout: StoryBrandingLayout) => (
    <StorySidebarBranding
      backLabel={t('story.collectionLink')}
      backTo={`/${slug || collectionId || ''}`}
      collectionName={collectionName}
      layout={layout}
    />
  );

  return (
    <AppLayout
      hasFooter={false}
      hasScrollRestored
      isFullscreen
      meta={meta}
    >
      <Box sx={styles.root(loaderHandoffStore.revealing === 'story', loaderHandoffStore.isRevealWaiting)}>
        {/* The page's one h1, for search and screen readers; the full-screen story has none. */}
        {shownStory ? <Box component="h1" sx={styles.heading}>{shownStory.label}</Box> : null}
        {isWaiting ? <StoryLoaderIcon /> : null}
        {bucketStoryIsShown ? (
          <Story
            key={storyKey}
            branding={renderBranding}
            connectRouter
            fullscreen
            showLocaleSelector
            showStoryId
            story={storyManifest || undefined}
          />
        ) : null}
        {apiStoryIsShown ? (
          <StoriesAPIStory
            key={storyKey}
            branding={renderBranding}
            collectionId={Number(collectionId)}
            connectRouter
            fullscreen
            showLocaleSelector
            showStoryId
            storyId={storyId}
          />
        ) : null}
      </Box>
    </AppLayout>
  );
});

export default StoryView;
