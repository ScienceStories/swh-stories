import { observer } from 'mobx-react-lite';
import { useLocation } from 'react-router';

import ArchiveBand from '../../components/containers/ArchiveBand/ArchiveBand';
import CollectionsSection from '../../components/containers/CollectionsSection/CollectionsSection';
import HomeHero from '../../components/containers/HomeHero/HomeHero';
import AppLayout from '../../components/layout/AppLayout/AppLayout';
import { HOME_TITLE } from '../../configs/seo';
import useHashScroll from '../../hooks/useHashScroll';

const meta = { title: HOME_TITLE };

const HomeView = observer(() => {
  const { hash } = useLocation();
  useHashScroll();

  return (
    <AppLayout hasScrollRestored={!hash} meta={meta}>
      <HomeHero />
      <CollectionsSection />
      <ArchiveBand />
    </AppLayout>
  );
});

export default HomeView;
