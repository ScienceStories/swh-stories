import Box from '@mui/material/Box';
import { observer } from 'mobx-react-lite';
import { PoweredByStoriesServices, useLocale } from 'react-stories-api';

import { FooterLinks, SCIENCE_STORIES_URL, SWH_URL } from '../../../constants';
import styles from './Footer.styles';

const copyDate = `© ${new Date().getFullYear()}`;

const Footer = observer(() => {
  const { t } = useLocale();
  return (
    <Box component="footer" sx={styles.root}>
      <PoweredByStoriesServices sx={styles.poweredBy} />
      <Box aria-label={t('footer.partners')} component="ul" sx={styles.logos}>
        {FooterLinks.map(({ logo, name, url }) => (
          <li key={name}>
            <Box component="a" href={url} rel="noreferrer" sx={styles.logoLink} target="_blank">
              <Box alt={name} component="img" loading="lazy" src={logo} sx={styles.logo} />
            </Box>
          </li>
        ))}
      </Box>
      <Box component="p" sx={styles.credit}>
        {`${copyDate}, `}
        <a href={SWH_URL} rel="noreferrer" target="_blank">Software Heritage</a>
        {` ${t('footer.credit')} `}
        <a href={SCIENCE_STORIES_URL} rel="noreferrer" target="_blank">{t('footer.team')}</a>
      </Box>
    </Box>
  );
});

export default Footer;
