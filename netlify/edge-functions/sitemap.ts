/**
 * /sitemap.xml: the home page, each published collection and every published story in it. Built
 * from the API's collection list and paginated story lists, because the API's own
 * /collections/{id}/sitemap/ lists nothing for these collections. Keeps the API key out of the
 * repo.
 */
import { getAllStories, getJson, readApiConfig } from './lib/api.ts';
import {
  type ApiCollection, type ApiStorySummary, buildUrlset, sitemapUrls,
} from './lib/seo.ts';
import {
  collectionSlugs, DEFAULT_PROJECT_ID, site, SITE_LOCALE,
} from './lib/site.ts';

declare const Netlify: { env: { get(name: string): string | undefined } };

const API_TIMEOUT_MS = 8000;
const CDN_CACHE = 'public, s-maxage=86400, stale-while-revalidate=604800';
// A sitemap missing its stories is only cached briefly, so the next request tries again.
const CDN_CACHE_SHORT = 'public, s-maxage=300';

type CollectionsPage = { readonly collections: ApiCollection[] };

const xmlResponse = (body: string, cdnCache: string) => new Response(body, {
  headers: {
    'cache-control': 'public, max-age=0, must-revalidate',
    'content-type': 'application/xml; charset=utf-8',
    'netlify-cdn-cache-control': cdnCache,
  },
});

export default async () => {
  const config = readApiConfig((name) => Netlify.env.get(name));
  const homeOnly = () => buildUrlset(sitemapUrls(site(new Map()), '/'));
  if (!config) return xmlResponse(homeOnly(), CDN_CACHE_SHORT);
  try {
    const signal = AbortSignal.timeout(API_TIMEOUT_MS);
    const { collections } = await getJson<CollectionsPage>(
      config,
      '/api/collections/',
      { locale: SITE_LOCALE, project_id: config.projectId ?? DEFAULT_PROJECT_ID },
      signal,
    );
    const slugs = collectionSlugs(collections);
    const settings = site(slugs);
    const published = collections.filter(({ status }) => !status || status === 'PUBLISHED');
    const storyLists = await Promise.all(published.map(({ id }) => (
      getAllStories<ApiStorySummary>(config, id, {}, signal)
    )));
    return xmlResponse(buildUrlset([
      ...sitemapUrls(settings, '/'),
      ...published.flatMap((collection, index) => [
        ...sitemapUrls(settings, settings.collectionPath(collection.id), collection.updated_at),
        ...storyLists[index].flatMap((story) => (
          sitemapUrls(
            settings,
            settings.storyPath(story.collection_id, story.id),
            undefined,
            story.image,
          )
        )),
      ]),
    ]), CDN_CACHE);
  } catch (error) {
    // eslint-disable-next-line no-console -- the function log is the only place to see it
    console.error('sitemap:', String(error));
    return xmlResponse(homeOnly(), CDN_CACHE_SHORT);
  }
};

export const config = {
  cache: 'manual',
  path: '/sitemap.xml',
};
