import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { observer } from 'mobx-react-lite';
import { Link } from 'react-router';
import { StatusPage, useLocale } from 'react-stories-api';

import PageMeta from '../../components/layout/PageMeta/PageMeta';
import { formatPageTitle } from '../../configs/seo';
import { RoutePaths } from '../../constants';
import styles from './ErrorView.styles';

// The title and message of each error, as translation keys.
const COPY = {
  collection: { message: 'collection.notFound.message', title: 'collection.notFound.title' },
  default: { message: 'error.default.message', title: 'error.default.title' },
  page: { message: 'error.notFound.message', title: 'error.notFound.title' },
} as const;

interface Props {
  /** What went wrong: a collection or page that isn't there, or anything else. */
  readonly kind?: keyof typeof COPY;
}

/**
 * The site's own error page, laid out as the SDK lays out a story it can't show, so the site's
 * status page styles dress both alike.
 */
const ErrorView = observer(({ kind = 'default' }: Props) => {
  const { t } = useLocale();
  const { message, title } = COPY[kind];
  return (
    <Box sx={styles.root}>
      <PageMeta isIndexed={false} title={formatPageTitle(t(title))} />
      <StatusPage isFullscreen>
        <Grid>
          <Typography component="h1" variant="h3">{t(title)}</Typography>
        </Grid>
        <Divider />
        <Grid>
          <Typography variant="subtitle1">{t(message)}</Typography>
        </Grid>
        <Grid>
          <Button component={Link} to={RoutePaths.Home} variant="contained">
            {t('error.fallbackButton')}
          </Button>
        </Grid>
      </StatusPage>
    </Box>
  );
});

export default ErrorView;
