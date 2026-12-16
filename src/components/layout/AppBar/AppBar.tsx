import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import MuiAppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { observer } from 'mobx-react-lite';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { useLocale } from 'react-stories-api';

import {
  ABOUT_ANCHOR, APP_NAME, Images, RoutePaths,
} from '../../../constants';
import useStore from '../../../hooks/useStore';
import { formatStoryCount } from '../../../utils/format';
import { getScrollBehavior } from '../../../utils/motion';
import SearchOverlay from '../../presentational/SearchOverlay/SearchOverlay';
import HideOnScroll from '../../transitions/HideOnScroll/HideOnScroll';
import styles from './AppBar.styles';
import useIsOverHero from './useIsOverHero';

// The wordmark goes home and glides back to the top.
const scrollToTop = () => window.scrollTo({ behavior: getScrollBehavior(), top: 0 });

const isTyping = (target: EventTarget | null) => (
  target instanceof HTMLElement && (target.isContentEditable || target.matches('input, select, textarea'))
);

/**
 * The site's header: the wordmark goes home, the collections open in a menu, and the search (also
 * `/` and Cmd or Ctrl K) lists every program. Over the home page's opening it has no ground of its
 * own, and its far end is set in white on the ink.
 */
const AppBar = observer(() => {
  const { pathname } = useLocation();
  const { t } = useLocale();
  const { data, nav } = useStore();
  const isOverHero = useIsOverHero(pathname === RoutePaths.Home);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchOpenerRef = useRef<Element | null>(null);

  const openSearch = () => {
    searchOpenerRef.current = document.activeElement;
    setIsSearchOpen(true);
  };
  // Focus goes back where it was without the page following it: opened from the keyboard, the last
  // thing focused can be a long way up the page.
  const handleSearchExited = () => {
    if (searchOpenerRef.current instanceof HTMLElement) {
      searchOpenerRef.current.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = event.key === 'k' && (event.metaKey || event.ctrlKey);
      const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey
        && !isTyping(event.target);
      if ((!isShortcut && !isSlash) || document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      openSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <HideOnScroll>
        <MuiAppBar
          color="transparent"
          elevation={0}
          sx={styles.root(isOverHero)}
        >
          <Box component="nav" sx={styles.content}>
            <Box
              aria-label={APP_NAME}
              component={Link}
              onClick={scrollToTop}
              sx={styles.wordmarkLink}
              to={RoutePaths.Home}
            >
              <Box alt="" component="img" src={Images.swhIcon} sx={styles.logo} />
              <Box component="span" sx={styles.wordmark}>{APP_NAME}</Box>
            </Box>
            <Button
              aria-expanded={nav.exploreMenuIsOpen}
              aria-haspopup="menu"
              disableRipple
              endIcon={<ExpandMoreIcon />}
              onClick={nav.handleOpenExploreMenu}
              sx={styles.link(isOverHero)}
            >
              {t('nav.collections')}
            </Button>
            <Button
              component={Link}
              disableRipple
              sx={[styles.link(isOverHero), styles.linkAbout]}
              to={`${RoutePaths.Home}#${ABOUT_ANCHOR}`}
            >
              {t('nav.about')}
            </Button>
            {data.previewEnabled ? (
              <Chip
                clickable
                color="warning"
                label={t(nav.previewChipIsHovered ? 'nav.previewOff' : 'nav.previewOn')}
                onClick={nav.handleDisablePreview}
                onMouseEnter={() => nav.handleSetPreviewChipIsHovered(true)}
                onMouseLeave={() => nav.handleSetPreviewChipIsHovered(false)}
                size="small"
                sx={styles.previewChip}
              />
            ) : null}
            <IconButton
              aria-haspopup="dialog"
              aria-label={t('search.open')}
              onClick={openSearch}
              sx={styles.search(isOverHero)}
              title={t('search.open')}
            >
              <SearchIcon />
            </IconButton>
            <Menu
              anchorEl={nav.exploreAnchorEl}
              anchorOrigin={{ horizontal: 'left', vertical: 'bottom' }}
              onClose={nav.handleCloseExploreMenu}
              open={nav.exploreMenuIsOpen}
              slotProps={{ paper: { elevation: 0, sx: styles.menuPaper } }}
            >
              {nav.collectionsAreLoading ? (
                <MenuItem disabled>{t('nav.collectionsLoading')}</MenuItem>
              ) : null}
              {!nav.collectionsAreLoading && !nav.orderedCollections?.length ? (
                <MenuItem disabled>{t('nav.collectionsEmpty')}</MenuItem>
              ) : null}
              {nav.orderedCollections?.map(({ collection, collectionId }) => (
                <MenuItem
                  key={collectionId}
                  component={NavLink}
                  onClick={nav.handleCloseExploreMenu}
                  sx={styles.menuItem}
                  to={nav.getCollectionPath(collectionId)}
                >
                  <Box component="span" sx={styles.menuName}>{collection.name}</Box>
                  {collection.badge ? (
                    <Box component="span" sx={styles.badge}>{collection.badge}</Box>
                  ) : null}
                  <Box component="span" sx={styles.menuCount}>
                    {formatStoryCount(t, collection.total_stories_count)}
                  </Box>
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </MuiAppBar>
      </HideOnScroll>
      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onExited={handleSearchExited}
      />
    </>
  );
});

export default AppBar;
