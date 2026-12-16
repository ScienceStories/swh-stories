import { useEffect } from 'react';
import { useLocation } from 'react-router';

import {
  absoluteUrl, HOME_DESCRIPTION, SITE_LOCALE, SITE_NAME, SITE_SHARE_IMAGE,
} from '../../../configs/seo';
import type { PageMetaProps } from './PageMeta.types';

// The address the page was first loaded at: its HTML carries that page's structured data.
const FIRST_PATH = window.location.pathname;

/**
 * The page's title, description, canonical address and sharing tags, which React 19 hoists into
 * <head>. The defaults in index.html (and the edge function's, for the first page) are removed in
 * main.tsx, so each tag appears once.
 */
function PageMeta({
  description = undefined, image = undefined, isIndexed = true, path = undefined, title,
}: PageMetaProps) {
  const { pathname } = useLocation();
  const canonical = absoluteUrl(path ?? (pathname.replace(/\/+$/, '') || '/'));
  const pageDescription = description || HOME_DESCRIPTION;
  const imageUrl = image || SITE_SHARE_IMAGE;

  // After a navigation in the app, the first page's structured data no longer describes the page.
  useEffect(() => {
    if (pathname === FIRST_PATH) return;
    document.querySelectorAll('script[type="application/ld+json"][data-seo]').forEach((script) => {
      script.remove();
    });
  }, [pathname]);

  return (
    <>
      <title>{title}</title>
      <meta content={pageDescription} name="description" />
      <link href={canonical} rel="canonical" />
      {isIndexed ? null : <meta content="noindex" name="robots" />}
      <meta content="website" property="og:type" />
      <meta content={SITE_NAME} property="og:site_name" />
      <meta content={title} property="og:title" />
      <meta content={pageDescription} property="og:description" />
      <meta content={canonical} property="og:url" />
      <meta content={imageUrl} property="og:image" />
      <meta content={SITE_LOCALE} property="og:locale" />
      <meta content="summary_large_image" name="twitter:card" />
      <meta content={title} name="twitter:title" />
      <meta content={pageDescription} name="twitter:description" />
      <meta content={imageUrl} name="twitter:image" />
    </>
  );
}

export default PageMeta;
