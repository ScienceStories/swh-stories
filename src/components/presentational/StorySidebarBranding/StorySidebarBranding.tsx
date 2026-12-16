import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import { Link } from 'react-router';
import type { StoryBrandingLayout } from 'react-stories-api';

import { APP_NAME, Images, RoutePaths } from '../../../constants';
import styles from './StorySidebarBranding.styles';

interface StorySidebarBrandingProps {
  readonly backLabel: string;
  readonly backTo: string;
  readonly collectionName: string;
  readonly layout: StoryBrandingLayout;
}

/** The way out of a story, above its title: the site's wordmark, and back to the collection. */
export default function StorySidebarBranding({
  backLabel,
  backTo,
  collectionName,
  layout,
}: StorySidebarBrandingProps) {
  return (
    <Box sx={styles.root(layout)}>
      <Box aria-label={APP_NAME} component={Link} sx={styles.wordmarkLink} to={RoutePaths.Home}>
        <Box alt="" component="img" src={Images.swhIcon} sx={styles.logo} />
        {layout === 'mobile' ? null : <Box component="span" sx={styles.wordmark}>{APP_NAME}</Box>}
      </Box>
      <Box component={Link} sx={styles.backLink} title={backLabel} to={backTo}>
        <ArrowBackIcon aria-hidden />
        {collectionName}
      </Box>
    </Box>
  );
}
