/**
 * The site's address, name and home-page text, shared by the app (PageMeta, page titles) and the
 * Netlify edge functions (netlify/edge-functions), so both write the same tags. Plain constants
 * and functions only: the edge functions import this file as it is.
 */

export const SITE_ORIGIN = 'https://swh.stories.k2.services';

export const SITE_SHARE_IMAGE = `${SITE_ORIGIN}/images/share.jpg`;

export const SITE_LOCALE = 'en';

export const SITE_NAME = 'Software Stories';

export const TITLE_SEPARATOR = ' - ';

/** What follows a page's name in its title. */
export const TITLE_SUFFIX = `${SITE_NAME}${TITLE_SEPARATOR}Software Heritage`;

export const HOME_TITLE = TITLE_SUFFIX;

export const HOME_DESCRIPTION = 'Stories about historic software curated through the Software Heritage Acquisition Process, with collections from Inria, Pisa and India.';

const listNames = (names: readonly string[]) => (
  new Intl.ListFormat(SITE_LOCALE, { style: 'long', type: 'conjunction' }).format(names)
);

/** A collection's description, naming its programs once they are known. */
export const collectionDescription = (name: string, programs: readonly string[] = []) => {
  const subject = programs.length ? `${listNames(programs)} in ${name}` : `the software in ${name}`;
  return `Stories about ${subject}, from ${SITE_NAME} by Software Heritage.`;
};

/** A story's description: the program's own is often only a few words. */
export const storyDescription = (label: string, description: string, collection: string) => (
  `${label}: ${description.replace(/\.$/, '')}. A story from ${collection}, by Software Heritage.`
);

/** At most `max` characters, cut at a word, for meta descriptions. */
export const truncateText = (text: string, max = 160) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max / 2)).replace(/[\s,;:.–-]+$/, '')}…`;
};

/** A page's title: its name, then the site's. */
export const formatPageTitle = (name: string) => `${name}${TITLE_SEPARATOR}${TITLE_SUFFIX}`;

export const absoluteUrl = (path: string) => new URL(path, SITE_ORIGIN).toString();
