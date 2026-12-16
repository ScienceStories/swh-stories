/**
 * Adds each page's title, description, canonical address, sharing tags and structured data to the
 * HTML, with a plain summary of the page inside #root that React replaces on mount. Every visitor
 * gets the same HTML; crawlers that do not run JavaScript read the summary.
 *
 * Edge functions run before the `/* /index.html 200` rewrite in public/_redirects, so
 * `context.next()` returns the SPA's index.html. If the API is slow or fails, only the page's
 * address is corrected.
 */
import { ApiNotFoundError, getJson, readApiConfig } from './lib/api.ts';
import { archiveSections, storySourceCode } from './lib/archive.ts';
import {
  type ApiCollection,
  type ApiStory,
  type ApiStorySummary,
  buildCollectionPage,
  buildCollectionsPage,
  buildNotFoundPage,
  buildStoryPage,
  htmlToText,
  injectCanonical,
  injectSeo,
  type PageSeo,
} from './lib/seo.ts';
import {
  collectionDescription,
  collectionSlugs,
  DEFAULT_PROJECT_ID,
  findCollection,
  HOME_DESCRIPTION,
  HOME_TITLE,
  matchRoute,
  site,
  SITE_LOCALE,
  SITE_ORIGIN,
} from './lib/site.ts';

declare const Netlify: { env: { get(name: string): string | undefined } };

type Context = { next(): Promise<Response> };

const API_TIMEOUT_MS = 2500;
// Cached at Netlify's edge for a day and served stale for a week while it refreshes; a new deploy
// clears it. Query parameters (`?moment=`, say) do not change the page, so they share one copy.
const CDN_CACHE = 'public, s-maxage=86400, stale-while-revalidate=604800';
// Pages that may soon change: ones that are missing or unpublished.
const CDN_CACHE_SHORT = 'public, s-maxage=300';

type CollectionsPage = { readonly collections: ApiCollection[] };

type StoriesPage = { readonly stories: ApiStorySummary[] };

const noindexUnlessPublished = (page: PageSeo, status?: string) => (
  !status || status === 'PUBLISHED' ? page : { ...page, robots: 'noindex' }
);

const notFound = (path: string, title = 'Page not found') => (
  buildNotFoundPage(site(new Map()), path, {
    description: HOME_DESCRIPTION, locale: SITE_LOCALE, title,
  })
);

async function pageFor(url: URL): Promise<PageSeo | null> {
  const route = matchRoute(url.pathname);
  const config = readApiConfig((name) => Netlify.env.get(name));
  if (!route) return null;
  if (route.kind === 'notFound') return notFound(url.pathname);
  if (!config) return null;
  const locale = SITE_LOCALE;
  const signal = AbortSignal.timeout(API_TIMEOUT_MS);
  const { collections } = await getJson<CollectionsPage>(
    config,
    '/api/collections/',
    { locale, project_id: config.projectId ?? DEFAULT_PROJECT_ID },
    signal,
  );
  const slugs = collectionSlugs(collections);
  const settings = site(slugs);

  const storiesIn = (collectionId: number) => getJson<StoriesPage>(
    config,
    `/api/collections/${collectionId}/stories/`,
    { locale, page_size: 50 },
    signal,
  );

  if (route.kind === 'home') {
    const lists = await Promise.all(collections.map(({ id }) => storiesIn(id)));
    return buildCollectionsPage(collections, settings, {
      description: HOME_DESCRIPTION,
      locale,
      sections: [
        ...collections.map(({ name }, index) => ({
          items: lists[index].stories.map((story) => ({
            detail: htmlToText(story.description) || undefined,
            href: new URL(
              settings.storyPath(story.collection_id, story.id),
              SITE_ORIGIN,
            ).toString(),
            text: story.label,
          })),
          title: name,
        })),
        ...archiveSections((slug, storyId) => `${SITE_ORIGIN}/${slug}/${storyId}`),
      ],
      title: HOME_TITLE,
    });
  }

  const collection = findCollection(collections, slugs, route.collection);
  if (!collection) return notFound(url.pathname, 'Collection not found');
  const list = storiesIn(collection.id);

  if (route.kind === 'collection') {
    const { stories } = await list;
    const page = buildCollectionPage(collection, stories, settings, {
      description: collectionDescription(collection.name, stories.map(({ label }) => label)),
      locale,
    });
    return noindexUnlessPublished(page, collection.status);
  }

  const [story, more] = await Promise.all([
    getJson<ApiStory>(config, `/api/collections/${collection.id}/stories/${encodeURIComponent(route.storyId)}/`, { locale }, signal),
    list.catch(() => ({ stories: [] })),
  ]);
  const page = buildStoryPage({ ...story, collection_name: collection.name }, settings, {
    ...storySourceCode(story),
    locale,
    moreStories: more.stories,
  });
  return noindexUnlessPublished(page, collection.status);
}

export default async (request: Request, context: Context) => {
  const response = await context.next();
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return response;
  const url = new URL(request.url);
  let seo: PageSeo | null = null;
  try {
    seo = await pageFor(url);
  } catch (error) {
    if (error instanceof ApiNotFoundError) {
      seo = notFound(url.pathname);
    } else {
      // eslint-disable-next-line no-console -- the function log is the only place to see it
      console.error('seo-pages:', String(error));
    }
  }
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('etag');
  headers.set('content-type', 'text/html; charset=utf-8');
  const html = await response.text();
  if (!seo) {
    const canonical = new URL(url.pathname.replace(/\/+$/, '') || '/', SITE_ORIGIN).toString();
    return new Response(injectCanonical(html, canonical), { headers, status: response.status });
  }
  headers.set('netlify-cdn-cache-control', seo.robots ? CDN_CACHE_SHORT : CDN_CACHE);
  headers.set('netlify-vary', 'query=locale');
  return new Response(injectSeo(html, seo), { headers, status: seo.status ?? response.status });
};

// Every page path; files (/assets/..., /images/..., anything with an extension) are left alone.
// Netlify matches each pattern against the whole path.
export const config = {
  cache: 'manual',
  excludedPattern: ['^/(assets|fonts|images)/.*$', '^.*\\.[A-Za-z0-9]+$'],
  pattern: '^/.*$',
};
