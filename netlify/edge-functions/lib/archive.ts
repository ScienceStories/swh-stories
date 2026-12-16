/**
 * What the pages say about the Software Heritage archive: its size, and the archived source code of
 * the programs the stories are about. The same data the app shows, from src/data and the stories'
 * embedded archive pages.
 */
import localization from '../../../src/configs/localizationConfig.ts';
import { SITE_LOCALE } from '../../../src/configs/seo.ts';
import counts from '../../../src/data/archive-counts.json' with { type: 'json' };
import excerpts from '../../../src/data/code-excerpts.json' with { type: 'json' };
import type { ApiStory, Link, Section } from './seo.ts';

const ARCHIVE_URL = 'https://archive.softwareheritage.org';
const EMBED_URL = `${ARCHIVE_URL}/embed/`;

type SourceCode = {
  readonly name: string;
  readonly repository?: string;
  readonly swhid: string;
  readonly url: string;
};

const text = (key: string) => localization.translations?.[SITE_LOCALE]?.[key] ?? '';

/** A SWHID without its qualifiers (`;origin=...`), which identifies the content on its own. */
const coreSwhid = (swhid: string) => swhid.split(';')[0];

const embeddedSource = (url: unknown, name: string): SourceCode | null => {
  if (typeof url !== 'string' || !url.startsWith(EMBED_URL)) return null;
  const swhid = url.slice(EMBED_URL.length).trim().replace(/\/+$/, '');
  return {
    name,
    repository: /;origin=([^;]+)/.exec(swhid)?.[1],
    swhid: coreSwhid(swhid),
    url: `${ARCHIVE_URL}/${swhid}`,
  };
};

/** The archived source code a story embeds, and the file the home page quotes from it. */
const sourceCodeOf = (story: ApiStory): SourceCode[] => [
  ...(story.moments ?? []).flatMap(({ data, title }) => {
    const { url } = (data?.iframe ?? {}) as { url?: unknown };
    const source = embeddedSource(url, title || story.label);
    return source ? [source] : [];
  }),
  ...excerpts
    .filter(({ storyId }) => storyId === story.id)
    .map(({ file, swhid, url }) => ({ name: file, swhid, url })),
];

/** A story's archived source code, as a section of its summary and as structured data. */
export const storySourceCode = (story: ApiStory) => {
  const sources = sourceCodeOf(story);
  if (!sources.length) return {};
  const section: Section = {
    items: sources.map(({ name, swhid, url }) => ({ detail: swhid, href: url, text: name })),
    title: 'Source code in the Software Heritage archive',
  };
  return {
    about: {
      subjectOf: sources.map(({
        name, repository, swhid, url,
      }) => ({
        '@type': 'SoftwareSourceCode',
        codeRepository: repository,
        identifier: { '@type': 'PropertyValue', propertyID: 'SWHID', value: swhid },
        name,
        url,
      })),
    },
    sections: [section],
  };
};

const countedOn = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
  .format(new Date(counts.date));

/** The home page's sections on the archive: code from the collections, then the archive itself. */
export const archiveSections = (
  storyUrl: (collection: string, storyId: string) => string,
): Section[] => [
  {
    items: excerpts.map(({ collection, program, storyId }): Link => ({
      detail: text(`code.gloss.${storyId}`),
      href: storyUrl(collection, storyId),
      text: program,
    })),
    title: 'Source code from the collections',
  },
  {
    items: [
      { text: `${counts.files.toLocaleString('en-US')} ${text('about.counts.files')}` },
      { text: `${counts.projects.toLocaleString('en-US')} ${text('about.counts.projects')}` },
      { text: text('about.counts.date').replace('{date}', countedOn) },
      { href: 'https://www.softwareheritage.org/', text: text('about.archive.link') },
    ],
    note: text('about.archive.text'),
    title: text('about.archive.title'),
  },
];
