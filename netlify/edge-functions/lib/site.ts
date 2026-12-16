/**
 * Software Stories: routes, collection addresses and the text the edge functions add. The site's
 * address, name and home-page text come from the app's SEO config, and collection slugs from the
 * app's own slug function, so the app and the edge functions agree.
 */
import {
  collectionDescription,
  HOME_DESCRIPTION,
  HOME_TITLE,
  SITE_LOCALE,
  SITE_NAME,
  SITE_ORIGIN,
  SITE_SHARE_IMAGE,
  storyDescription,
  TITLE_SEPARATOR,
  TITLE_SUFFIX,
} from '../../../src/configs/seo.ts';
import { slugifyCollectionName } from '../../../src/utils/route.ts';
import type { ApiCollection, SiteConfig } from './seo.ts';

export {
  collectionDescription, HOME_DESCRIPTION, HOME_TITLE, SITE_LOCALE, SITE_ORIGIN,
};

/** The project whose collections the site shows, if the environment does not say. */
export const DEFAULT_PROJECT_ID = 166;

/** Paths that are files, not pages. */
const ASSET_PATH = /^\/(assets|fonts|images)\/|\.[a-z0-9]+$/i;

export const matchRoute = (pathname: string) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { kind: 'home' } as const;
  if (ASSET_PATH.test(path)) return null;
  const [collection, story, ...rest] = path.slice(1).split('/').map(decodeURIComponent);
  if (rest.length) return { kind: 'notFound' } as const;
  return story ? { collection, kind: 'story', storyId: story } as const : { collection, kind: 'collection' } as const;
};

/**
 * Each collection's slug, as the app's NavStore gives them: the name without "The" and
 * "Collection", in the API's order, with `-2`, `-3`... when two names give the same slug.
 */
export const collectionSlugs = (collections: readonly ApiCollection[]) => {
  const slugs = new Map<number, string>();
  const taken = new Set<string>();
  collections.forEach(({ id, name }) => {
    const preferred = slugifyCollectionName(name) || String(id).toLowerCase();
    let slug = preferred;
    for (let suffix = 2; taken.has(slug); suffix += 1) slug = `${preferred}-${suffix}`;
    taken.add(slug);
    slugs.set(id, slug);
  });
  return slugs;
};

/** The collection a path segment names: its slug, or its ID as the app also accepts. */
export const findCollection = (
  collections: readonly ApiCollection[],
  slugs: ReadonlyMap<number, string>,
  segment: string,
) => collections.find(({ id }) => (
  slugs.get(id) === segment.toLowerCase() || String(id) === segment
));

export const site = (slugs: ReadonlyMap<number, string>): SiteConfig => ({
  aboutType: ({ description }) => (
    /\b(dialect|programming language)\b/i.test(description ?? '') ? 'ComputerLanguage' : 'CreativeWork'
  ),
  collectionPath: (collectionId) => `/${slugs.get(collectionId) ?? collectionId}`,
  defaultLocale: SITE_LOCALE,
  describeStory: storyDescription,
  fallbackStoryDescription: { en: '{label}, in {collection}.' },
  hasCollection: (collectionId) => slugs.has(collectionId),
  locales: [SITE_LOCALE],
  name: { en: SITE_NAME },
  origin: SITE_ORIGIN,
  rtlLocales: [],
  shareImage: SITE_SHARE_IMAGE,
  storyPath: (collectionId, storyId) => (
    `/${slugs.get(collectionId) ?? collectionId}/${encodeURIComponent(storyId)}`
  ),
  strings: {
    en: {
      collections: 'Collections',
      moreStories: 'More stories',
      partOf: 'Part of',
      sources: 'Sources',
      stories: 'Stories',
      wikidata: 'Wikidata item',
      wikipedia: 'Wikipedia article',
    },
  },
  titleSeparator: TITLE_SEPARATOR,
  titleSuffix: { en: TITLE_SUFFIX },
});
