import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { type PropsWithChildren, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useStoriesAPI } from 'react-stories-api';

import useStore from '../../../hooks/useStore';
import AppBar from '../AppBar/AppBar';
import Footer from '../Footer/Footer';
import PageMeta from '../PageMeta/PageMeta';
import type { PageMetaProps } from '../PageMeta/PageMeta.types';
import styles from './AppLayout.styles';

interface Props extends PropsWithChildren {
  readonly hasFooter?: boolean;
  /** Whether the page opens at its top. */
  readonly hasScrollRestored?: boolean;
  readonly isFullscreen?: boolean;
  readonly meta: PageMetaProps;
}

const AppLayout = observer(({
  children,
  hasFooter = true,
  hasScrollRestored = false,
  isFullscreen = false,
  meta,
}: Props) => {
  const reactStoriesAPIStore = useStoriesAPI();
  const { search } = useLocation();
  const store = useStore();

  useEffect(() => {
    store.setReactStoriesAPIStore(reactStoriesAPIStore);
  }, [reactStoriesAPIStore, store]);

  useEffect(() => {
    store.data.syncPreviewFromQuery(search);
  }, [search, store]);

  useEffect(() => {
    if (hasScrollRestored) {
      window.scrollTo(0, 0);
    }
  }, [hasScrollRestored]);

  return (
    <Box sx={styles.root}>
      <PageMeta {...meta} />
      {isFullscreen ? null : <AppBar />}
      <Box component="main" sx={styles.main}>
        {children}
      </Box>
      {hasFooter ? <Footer /> : null}
    </Box>
  );
});

export default AppLayout;
