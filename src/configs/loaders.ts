import type { ComponentProps } from 'react';
import type { StoriesAPIProvider } from 'react-stories-api';

import { CollectionLoaderIcon, StoryLoaderIcon } from '../components/presentational/SiteLoader/LoaderIcons';

// The site's loading pages, which the SDK shows while a collection or a story is fetched.
const loaders: ComponentProps<typeof StoriesAPIProvider>['loaders'] = {
  collection: { iconComponent: CollectionLoaderIcon },
  story: { iconComponent: StoryLoaderIcon },
};

export default loaders;
