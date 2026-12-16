import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { useLocale } from 'react-stories-api';

import { ABOUT_ANCHOR, SWH_URL, SWHAP_URL } from '../../../constants';
import archiveCounts from '../../../data/archive-counts.json';
import useInView from '../../../hooks/useInView';
import styles from './ArchiveBand.styles';
import ArchiveBurst from './ArchiveBurst';
import RollingCount from './RollingCount';

const COUNTS = [
  { count: archiveCounts.files, label: 'about.counts.files' },
  { count: archiveCounts.projects, label: 'about.counts.projects' },
] as const;

// The day alone, so it reads the same in every time zone.
const COUNTED_ON = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
  .format(new Date(archiveCounts.date));

/** What Software Heritage is, and how much its archive held when last counted. */
const ArchiveBand = observer(() => {
  const { t } = useLocale();
  const [ref, isInView] = useInView<HTMLDListElement>();

  return (
    <Box component="section" id={ABOUT_ANCHOR} sx={styles.root}>
      <ArchiveBurst />
      <Box sx={styles.content}>
        <Box sx={styles.intro}>
          <Box component="h2" sx={styles.title}>{t('about.archive.title')}</Box>
          <Box component="p" sx={styles.text}>{t('about.archive.text')}</Box>
          <Box sx={styles.links}>
            <Box component="a" href={SWH_URL} rel="noreferrer" sx={styles.link} target="_blank">
              {t('about.archive.link')}
            </Box>
            <Box component="a" href={SWHAP_URL} rel="noreferrer" sx={styles.link} target="_blank">
              {t('about.process.link')}
            </Box>
          </Box>
        </Box>
        <Box ref={ref} component="dl" sx={styles.counts}>
          {COUNTS.map(({ count, label }) => (
            <Box key={label} sx={styles.count}>
              <Box component="dt" sx={styles.countLabel}>{t(label)}</Box>
              <Box component="dd" sx={styles.countValue}>
                <RollingCount count={count} isRolling={isInView} />
              </Box>
            </Box>
          ))}
        </Box>
        <Box component="p" sx={styles.date}>
          {t('about.counts.date').replace('{date}', COUNTED_ON)}
        </Box>
      </Box>
    </Box>
  );
});

export default ArchiveBand;
