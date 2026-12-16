import { useLocale } from 'react-stories-api';

import SiteLoader from './SiteLoader';

// What the SDK shows in place of its loading icon.
export function CollectionLoaderIcon() {
  const { t } = useLocale();
  return (
    <SiteLoader
      kind="collection"
      label={t('loader.collection')}
    />
  );
}

export function StoryLoaderIcon() {
  const { t } = useLocale();
  return (
    <SiteLoader
      kind="story"
      label={t('loader.story')}
    />
  );
}
