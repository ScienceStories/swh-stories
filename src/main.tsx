import './index.css';

import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { StoriesAPIProvider } from 'react-stories-api';

import StoryLoaderHold from './components/presentational/SiteLoader/StoryLoaderHold';
import storiesAPIConfig from './configs/storiesAPIConfig';
import router from './router';
import RootStore from './state/rootStore';

// index.html (and, for the first page, the edge function) ships default title, description and
// sharing tags; each page's PageMeta renders its own, so the defaults go before the app mounts.
document.head.querySelectorAll('title[data-seo], meta[data-seo], link[data-seo]').forEach((tag) => {
  tag.remove();
});

// maplibre-gl 6 needs its web worker's URL before a map is created. It is imported lazily, as the
// SDK's map moments import it, so it stays out of the entry chunk; this callback is queued before
// any map code can load the same module, so it runs before a map exists.
void import('maplibre-gl').then(({ setWorkerUrl }) => setWorkerUrl(workerUrl));

const startApp = async () => {
  const root = createRoot(document.getElementById('root')!);
  const rootStore = RootStore.initContext();
  const RootStoreContext = RootStore.StoreContext;
  await rootStore.init();
  root.render(
    <StrictMode>
      <RootStoreContext value={rootStore}>
        <StoriesAPIProvider {...storiesAPIConfig}>
          <RouterProvider router={router} />
          <StoryLoaderHold />
        </StoriesAPIProvider>
      </RootStoreContext>
    </StrictMode>,
  );
};

void startApp();
