/**
 * Builds each page's metadata, structured data and plain-HTML summary from Stories Services API
 * responses, and writes them into the SPA's index.html. Pure functions only (no fetches, no
 * Netlify globals), so scripts can run them against saved API responses.
 *
 * The same file is used by every Stories client app; what differs per site is in ./site.ts.
 */

// API shapes (only the fields used here)

export type ApiMoment = {
  readonly data?: Record<string, unknown> | null;
  readonly id: string;
  readonly subtitle?: string | null;
  readonly template_moment_type?: string | null;
  readonly title?: string | null;
  readonly type: string;
};

export type ApiStorySummary = {
  readonly collection_id: number;
  readonly description?: string | null;
  readonly id: string;
  readonly image?: string | null;
  readonly label: string;
  readonly status?: string;
};

export type ApiStory = ApiStorySummary & {
  readonly collection_name?: string | null;
  readonly locale?: string;
  readonly moments?: ApiMoment[];
};

export type ApiCollection = {
  readonly description?: string | null;
  readonly id: number;
  readonly image?: string | null;
  readonly name: string;
  readonly status?: string;
  readonly total_stories_count?: number;
  readonly updated_at?: string;
};

// Site settings

export type SummaryStrings = {
  readonly collections: string;
  readonly moreStories: string;
  readonly partOf: string;
  readonly sources: string;
  readonly stories: string;
  readonly wikidata: string;
  readonly wikipedia: string;
};

export type SiteConfig = {
  /** schema.org type of what a story is about: Person, Photograph, Thing... */
  readonly aboutType: string | ((story: ApiStory) => string);
  readonly collectionPath: (collectionId: number) => string;
  readonly defaultLocale: string;
  /** A story's meta description, where its own is too short to stand alone in search results. */
  readonly describeStory?: (label: string, description: string, collection: string) => string;
  /** Text for a story with no description; `{label}` and `{collection}` are filled in. */
  readonly fallbackStoryDescription: Readonly<Record<string, string>>;
  /** Whether a collection's stories are on this site, so related-story links stay on it. */
  readonly hasCollection: (collectionId: number) => boolean;
  readonly locales: readonly string[];
  readonly name: Readonly<Record<string, string>>;
  readonly origin: string;
  readonly rtlLocales: readonly string[];
  readonly shareImage: string;
  readonly storyPath: (collectionId: number, storyId: string) => string;
  readonly strings: Readonly<Record<string, SummaryStrings>>;
  /** What follows a page name in its title, after `titleSeparator`. */
  readonly titleSuffix: Readonly<Record<string, string>>;
  readonly titleSeparator: string;
};

export type PageSeo = {
  readonly alternates: readonly { readonly href: string; readonly hreflang: string }[];
  readonly bodyHtml: string;
  readonly canonical: string;
  readonly description: string;
  readonly dir: 'ltr' | 'rtl';
  readonly image: string;
  readonly jsonLd: readonly Record<string, unknown>[];
  readonly lang: string;
  readonly ogType: 'article' | 'website';
  readonly robots?: string;
  readonly siteName: string;
  /** The response's HTTP status; 200 when absent. */
  readonly status?: number;
  readonly title: string;
};

// Text

const ENTITIES: Record<string, string> = {
  amp: '&', apos: "'", gt: '>', lt: '<', nbsp: ' ', quot: '"',
};

const decodeEntity = (match: string, entity: string) => {
  if (entity.startsWith('#x') || entity.startsWith('#X')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
  if (entity.startsWith('#')) return String.fromCodePoint(Number(entity.slice(1)));
  return ENTITIES[entity.toLowerCase()] ?? match;
};

/** Plain text from API rich text: tags dropped, entities decoded, paragraph breaks kept. */
export const htmlToText = (html: string | null | undefined) => (html ?? '')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/(p|div|li|h[1-6])>/gi, '\n\n')
  .replace(/<[^>]*>/g, '')
  .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, decodeEntity)
  .replace(/[ \t\r\f]+/g, ' ')
  .replace(/ *\n */g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

export const toParagraphs = (text: string) => text
  .split(/\n\s*\n/)
  .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
  .filter(Boolean);

/** At most `max` characters, cut at a word, for meta descriptions. */
export const truncate = (text: string, max = 160) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const atWord = cut.lastIndexOf(' ') > max / 2 ? cut.slice(0, cut.lastIndexOf(' ')) : cut;
  return `${atWord.replace(/[\s,;:.–-]+$/, '')}…`;
};

export const escapeHtml = (text: string) => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const fill = (template: string, values: Record<string, string>) => template
  .replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

// URLs

export const isQid = (id: string) => /^Q\d+$/.test(id);

export const wikidataUrl = (qid: string) => `https://www.wikidata.org/wiki/${qid}`;

const isHttpUrl = (url: unknown): url is string => typeof url === 'string' && /^https?:\/\//i.test(url);

/** The page's address in `locale`: the default locale has none in the URL, others `?locale=`. */
export const localizedUrl = (site: SiteConfig, path: string, locale: string) => {
  const url = new URL(path, site.origin);
  if (locale !== site.defaultLocale) url.searchParams.set('locale', locale);
  return url.toString();
};

const alternatesFor = (site: SiteConfig, path: string) => (site.locales.length < 2 ? [] : [
  ...site.locales.map((locale) => ({ href: localizedUrl(site, path, locale), hreflang: locale })),
  { href: localizedUrl(site, path, site.defaultLocale), hreflang: 'x-default' },
]);

export const pageTitle = (site: SiteConfig, name: string, locale: string) => (
  `${name}${site.titleSeparator}${site.titleSuffix[locale] ?? site.titleSuffix[site.defaultLocale]}`
);

const pick = <T>(record: Readonly<Record<string, T>>, site: SiteConfig, locale: string) => (
  record[locale] ?? record[site.defaultLocale]
);

const organizationRef = (site: SiteConfig) => ({ '@id': `${site.origin}/#organization` });

const websiteRef = (site: SiteConfig) => ({ '@id': `${site.origin}/#website` });

/** The page's place in the site, from the home page down to the page itself. */
const breadcrumbLd = (
  site: SiteConfig,
  locale: string,
  pages: readonly { readonly name: string; readonly url: string }[],
) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { name: pick(site.name, site, locale), url: localizedUrl(site, '/', locale) },
    ...pages,
  ].map(({ name, url }, index) => ({
    '@type': 'ListItem', item: url, name, position: index + 1,
  })),
});

// Story moments

export type Link = { readonly href?: string; readonly text: string; readonly detail?: string };

export type Section = { readonly items: Link[]; readonly note?: string; readonly title: string };

const asRecord = (value: unknown): Record<string, unknown> => (
  value && typeof value === 'object' ? value as Record<string, unknown> : {}
);

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const asText = (value: unknown) => (typeof value === 'string' ? htmlToText(value) : '');

/** A moment title or subtitle with the story's name filled in; null if other placeholders stay. */
const momentText = (text: string | null | undefined, label: string) => {
  const filled = (text ?? '').replace(/\{story\.label\}/g, label).trim();
  return filled && !filled.includes('{') ? filled : null;
};

const sourceNote = (moment: ApiMoment, label: string) => (
  moment.template_moment_type?.startsWith('dynamic') ? momentText(moment.subtitle, label) ?? undefined : undefined
);

const timelineSection = (moment: ApiMoment, label: string): Section | null => {
  const events = asArray(asRecord(asRecord(moment.data).timeline).events).slice(0, 15);
  const items = events.map((event) => {
    const { date, description, title } = asRecord(event);
    const { label: dateLabel, year } = asRecord(date);
    const when = asText(dateLabel) || (typeof year === 'number' ? String(year) : '');
    const what = asText(title);
    return { detail: asText(description) || undefined, text: when && what ? `${when}: ${what}` : what };
  }).filter((item) => item.text);
  const title = momentText(moment.title, label);
  return items.length && title ? { items, note: sourceNote(moment, label), title } : null;
};

const educationSection = (moment: ApiMoment, label: string): Section | null => {
  const items = asArray(asRecord(moment.data).education).slice(0, 10).map((entry) => {
    const { name, url } = asRecord(asRecord(entry).institution);
    return { href: isHttpUrl(url) ? url : undefined, text: asText(name) };
  }).filter((item) => item.text);
  const title = momentText(moment.title, label);
  return items.length && title ? { items, note: sourceNote(moment, label), title } : null;
};

const peopleSection = (
  moment: ApiMoment,
  label: string,
  site: SiteConfig,
  locale: string,
): Section | null => {
  const items = asArray(asRecord(moment.data).items).slice(0, 20).map((entry) => {
    const { description, link, name } = asRecord(entry);
    const { collection_id: collectionId, story_id: storyId } = asRecord(link);
    const onSite = typeof collectionId === 'number' && typeof storyId === 'string' && site.hasCollection(collectionId);
    return {
      detail: asText(description) || undefined,
      href: onSite ? localizedUrl(site, site.storyPath(collectionId, storyId), locale) : undefined,
      text: asText(name),
    };
  }).filter((item) => item.text);
  const title = momentText(moment.title, label);
  return items.length && title ? { items, note: sourceNote(moment, label), title } : null;
};

/** A reference card's heading and the address it points to. */
const referenceLink = (card: unknown): Link => {
  const blocks = asArray(asRecord(card).blocks).map(asRecord);
  const heading = blocks.find((block) => block.type === 'TEXT' && typeof block.text === 'string');
  const button = blocks.map((block) => asRecord(block.button).url).find(isHttpUrl);
  const richText = blocks.find((block) => block.type === 'RICH_TEXT' && typeof block.html === 'string');
  const href = button ?? (richText ? /href="([^"]+)"/.exec(String(richText.html))?.[1] : undefined);
  const detail = richText ? htmlToText(String(richText.html)) : undefined;
  return { detail, href: isHttpUrl(href) ? href : undefined, text: asText(heading?.text) };
};

const referenceLinks = (moment: ApiMoment) => asArray(asRecord(moment.data).cards)
  .map(referenceLink)
  .filter((item) => item.text && item.href)
  .slice(0, 15);

// HTML

const linkHtml = ({ detail, href, text }: Link) => {
  const name = href ? `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>` : escapeHtml(text);
  return `<li>${name}${detail && detail !== text ? `: ${escapeHtml(detail)}` : ''}</li>`;
};

const sectionHtml = ({ items, note, title }: Section) => [
  '<section>',
  `<h2>${escapeHtml(title)}</h2>`,
  note ? `<p>${escapeHtml(note)}</p>` : '',
  `<ul>${items.map(linkHtml).join('')}</ul>`,
  '</section>',
].join('');

const paragraphsHtml = (text: string) => toParagraphs(text).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');

const summaryHtml = (content: string, lang: string, dir: string) => (
  `<main class="seo-summary" lang="${lang}" dir="${dir}">${content}</main>`
);

// Pages

type StoryPageOptions = {
  /** More structured data on what the story is about, such as its source code. */
  readonly about?: Record<string, unknown>;
  readonly locale: string;
  readonly moreStories?: readonly ApiStorySummary[];
  readonly sections?: readonly Section[];
};

export function buildStoryPage(
  story: ApiStory,
  site: SiteConfig,
  {
    about: moreAbout, locale, moreStories = [], sections: moreSections = [],
  }: StoryPageOptions,
): PageSeo {
  const strings = pick(site.strings, site, locale);
  const siteName = pick(site.name, site, locale);
  const { label } = story;
  const path = site.storyPath(story.collection_id, story.id);
  const canonical = localizedUrl(site, path, locale);
  const collectionUrl = localizedUrl(site, site.collectionPath(story.collection_id), locale);
  const collectionName = story.collection_name || siteName;
  const description = htmlToText(story.description) || fill(
    pick(site.fallbackStoryDescription, site, locale),
    { collection: collectionName, label },
  );
  const moments = story.moments ?? [];
  const wikipedia = moments
    .filter((moment) => moment.type === 'wikipedia')
    .map((moment) => asRecord(moment.data).url)
    .find(isHttpUrl);
  const wikidata = isQid(story.id) ? wikidataUrl(story.id) : undefined;
  const image = isHttpUrl(story.image) ? story.image : site.shareImage;
  const dir = site.rtlLocales.includes(locale) ? 'rtl' : 'ltr';

  const sections: Section[] = [];
  moments.forEach((moment) => {
    const section = (moment.type === 'timeline' && timelineSection(moment, label))
      || (moment.type === 'education' && educationSection(moment, label))
      || (moment.type === 'people' && peopleSection(moment, label, site, locale))
      || null;
    if (section) sections.push(section);
  });
  sections.push(...moreSections);
  const sources: Link[] = [
    ...(wikidata ? [{ href: wikidata, text: `${strings.wikidata}: ${story.id}` }] : []),
    ...(wikipedia ? [{ href: wikipedia, text: strings.wikipedia }] : []),
    ...moments
      .filter((moment) => moment.type === 'cardsContent' && moment.template_moment_type === 'dynamicReferences')
      .flatMap(referenceLinks),
  ];
  if (sources.length) sections.push({ items: sources, title: strings.sources });
  const others = moreStories.filter((other) => other.id !== story.id).slice(0, 8).map((other) => ({
    detail: htmlToText(other.description) || undefined,
    href: localizedUrl(site, site.storyPath(other.collection_id, other.id), locale),
    text: other.label,
  }));
  if (others.length) sections.push({ items: others, title: strings.moreStories });

  const about: Record<string, unknown> = {
    '@type': typeof site.aboutType === 'function' ? site.aboutType(story) : site.aboutType,
    description: htmlToText(story.description) || undefined,
    name: label,
    ...moreAbout,
  };
  if (wikidata) {
    about['@id'] = wikidata;
    about.sameAs = wikipedia ? [wikidata, wikipedia] : [wikidata];
  }

  const metaDescription = site.describeStory && story.description
    ? site.describeStory(label, description, collectionName)
    : description;

  return {
    alternates: alternatesFor(site, path),
    bodyHtml: summaryHtml([
      '<article>',
      `<h1>${escapeHtml(label)}</h1>`,
      paragraphsHtml(description),
      `<p>${escapeHtml(strings.partOf)} <a href="${escapeHtml(collectionUrl)}">${escapeHtml(collectionName)}</a></p>`,
      sections.map(sectionHtml).join(''),
      '</article>',
    ].join(''), locale, dir),
    canonical,
    description: truncate(metaDescription),
    dir,
    image,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@id': `${canonical}#article`,
      '@type': 'Article',
      about,
      description: truncate(metaDescription, 300),
      headline: truncate(label, 110),
      image: [image],
      inLanguage: locale,
      isPartOf: {
        '@id': collectionUrl,
        '@type': 'CollectionPage',
        isPartOf: websiteRef(site),
        name: collectionName,
        url: collectionUrl,
      },
      mainEntityOfPage: canonical,
      publisher: organizationRef(site),
      url: canonical,
    }, breadcrumbLd(site, locale, [
      { name: collectionName, url: collectionUrl },
      { name: label, url: canonical },
    ])],
    lang: locale,
    ogType: 'article',
    robots: story.status && story.status !== 'PUBLISHED' ? 'noindex' : undefined,
    siteName,
    title: pageTitle(site, label, locale),
  };
}

type CollectionPageOptions = {
  readonly description?: string;
  readonly locale: string;
  readonly path?: string;
  readonly title?: string;
};

/** A collection's page: its name, description and up to 50 of its stories. */
export function buildCollectionPage(
  collection: ApiCollection,
  stories: readonly ApiStorySummary[],
  site: SiteConfig,
  {
    description: descriptionOverride, locale, path = site.collectionPath(collection.id), title,
  }: CollectionPageOptions,
): PageSeo {
  const strings = pick(site.strings, site, locale);
  const canonical = localizedUrl(site, path, locale);
  const text = htmlToText(collection.description);
  // A description that is only markup (a row of logos, say) says nothing on its own.
  const description = descriptionOverride ?? (text.length >= 60 ? text : '');
  const listed = stories.slice(0, 50);
  const dir = site.rtlLocales.includes(locale) ? 'rtl' : 'ltr';
  const storyUrl = (story: ApiStorySummary) => (
    localizedUrl(site, site.storyPath(story.collection_id, story.id), locale)
  );
  return {
    alternates: alternatesFor(site, path),
    bodyHtml: summaryHtml([
      `<h1>${escapeHtml(collection.name)}</h1>`,
      paragraphsHtml(text.length >= 60 ? text : description),
      listed.length ? sectionHtml({
        items: listed.map((story) => ({
          detail: htmlToText(story.description) || undefined,
          href: storyUrl(story),
          text: story.label,
        })),
        title: strings.stories,
      }) : '',
    ].join(''), locale, dir),
    canonical,
    description: truncate(description || collection.name),
    dir,
    // The site's 1200x630 card: collection images are banners of other sizes, or none.
    image: site.shareImage,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@id': canonical,
      '@type': 'CollectionPage',
      description: truncate(description || collection.name, 300),
      inLanguage: locale,
      isPartOf: websiteRef(site),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: listed.map((story, index) => ({
          '@type': 'ListItem',
          name: story.label,
          position: index + 1,
          url: storyUrl(story),
        })),
        numberOfItems: collection.total_stories_count ?? stories.length,
      },
      name: collection.name,
      publisher: organizationRef(site),
      url: canonical,
    }, breadcrumbLd(site, locale, [{ name: collection.name, url: canonical }])],
    lang: locale,
    ogType: 'website',
    siteName: pick(site.name, site, locale),
    title: title ?? pageTitle(site, collection.name, locale),
  };
}

type CollectionsPageOptions = {
  readonly description: string;
  readonly intro?: string;
  readonly locale: string;
  readonly sections?: readonly Section[];
  readonly title: string;
};

/** A page listing collections (a site's home page when it has several). */
export function buildCollectionsPage(
  collections: readonly ApiCollection[],
  site: SiteConfig,
  {
    description, intro, locale, sections = [], title,
  }: CollectionsPageOptions,
): PageSeo {
  const strings = pick(site.strings, site, locale);
  const canonical = localizedUrl(site, '/', locale);
  const dir = site.rtlLocales.includes(locale) ? 'rtl' : 'ltr';
  const collectionUrl = (collection: ApiCollection) => (
    localizedUrl(site, site.collectionPath(collection.id), locale)
  );
  const siteName = pick(site.name, site, locale);
  return {
    alternates: alternatesFor(site, '/'),
    bodyHtml: summaryHtml([
      `<h1>${escapeHtml(siteName)}</h1>`,
      paragraphsHtml(intro ?? description),
      sectionHtml({
        items: collections.map((collection) => ({
          href: collectionUrl(collection),
          text: collection.name,
        })),
        title: strings.collections,
      }),
      ...sections.map(sectionHtml),
    ].join(''), locale, dir),
    canonical,
    description: truncate(description),
    dir,
    image: site.shareImage,
    jsonLd: [{
      '@context': 'https://schema.org',
      '@id': canonical,
      '@type': 'CollectionPage',
      description: truncate(description, 300),
      inLanguage: locale,
      isPartOf: websiteRef(site),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: collections.map((collection, index) => ({
          '@type': 'ListItem',
          name: collection.name,
          position: index + 1,
          url: collectionUrl(collection),
        })),
        numberOfItems: collections.length,
      },
      name: siteName,
      publisher: organizationRef(site),
      url: canonical,
    }],
    lang: locale,
    ogType: 'website',
    siteName,
    title,
  };
}

/** An address the site has no page for: a 404 that search engines drop. */
export function buildNotFoundPage(
  site: SiteConfig,
  path: string,
  { description, locale, title }: { description: string; locale: string; title: string },
): PageSeo {
  return {
    alternates: [],
    bodyHtml: summaryHtml([
      `<h1>${escapeHtml(title)}</h1>`,
      `<p><a href="${escapeHtml(localizedUrl(site, '/', locale))}">${escapeHtml(pick(site.name, site, locale))}</a></p>`,
    ].join(''), locale, site.rtlLocales.includes(locale) ? 'rtl' : 'ltr'),
    canonical: localizedUrl(site, path, locale),
    description: truncate(description),
    dir: site.rtlLocales.includes(locale) ? 'rtl' : 'ltr',
    image: site.shareImage,
    jsonLd: [],
    lang: locale,
    ogType: 'website',
    robots: 'noindex',
    siteName: pick(site.name, site, locale),
    status: 404,
    title: pageTitle(site, title, locale),
  };
}

// index.html

const attr = (name: string, value: string) => `${name}="${escapeHtml(value)}"`;

const headTags = (seo: PageSeo) => [
  `<title data-seo>${escapeHtml(seo.title)}</title>`,
  `<meta data-seo ${attr('name', 'description')} ${attr('content', seo.description)} />`,
  `<link data-seo rel="canonical" ${attr('href', seo.canonical)} />`,
  ...seo.alternates.map(({ href, hreflang }) => `<link data-seo rel="alternate" ${attr('hreflang', hreflang)} ${attr('href', href)} />`),
  seo.robots ? `<meta data-seo name="robots" ${attr('content', seo.robots)} />` : '',
  `<meta data-seo property="og:type" ${attr('content', seo.ogType)} />`,
  `<meta data-seo property="og:site_name" ${attr('content', seo.siteName)} />`,
  `<meta data-seo property="og:title" ${attr('content', seo.title)} />`,
  `<meta data-seo property="og:description" ${attr('content', seo.description)} />`,
  `<meta data-seo property="og:url" ${attr('content', seo.canonical)} />`,
  `<meta data-seo property="og:image" ${attr('content', seo.image)} />`,
  `<meta data-seo property="og:locale" ${attr('content', seo.lang)} />`,
  '<meta data-seo name="twitter:card" content="summary_large_image" />',
  `<meta data-seo name="twitter:title" ${attr('content', seo.title)} />`,
  `<meta data-seo name="twitter:description" ${attr('content', seo.description)} />`,
  `<meta data-seo name="twitter:image" ${attr('content', seo.image)} />`,
  ...seo.jsonLd.map((data) => (
    `<script data-seo type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`
  )),
].filter(Boolean).join('\n    ');

/**
 * index.html with the page's tags in place of the defaults marked `data-seo`, its language on
 * <html>, and its summary inside #root. Replacements use functions, so `$` in API text stays as is.
 */
export function injectSeo(html: string, seo: PageSeo) {
  return html
    .replace(/\s*<title\b[^>]*\bdata-seo\b[^>]*>[\s\S]*?<\/title>/g, '')
    .replace(/\s*<(meta|link)\b[^>]*\bdata-seo\b[^>]*>/g, '')
    .replace(/\s*<script\b[^>]*\bdata-seo\b[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/<html\b[^>]*>/, () => `<html lang="${escapeHtml(seo.lang)}" dir="${seo.dir}">`)
    .replace('</head>', () => `  ${headTags(seo)}\n  </head>`)
    .replace(/<div id="root"><\/div>/, () => `<div id="root">${seo.bodyHtml}</div>`);
}

/**
 * index.html with only its address corrected, for when the page's own metadata can't be built. The
 * defaults name the home page, and left alone they would tell search engines this is a copy of it.
 */
export const injectCanonical = (html: string, canonical: string) => html
  .replace(/(<link\b[^>]*\brel="canonical"[^>]*\bhref=")[^"]*/, (_, start: string) => `${start}${escapeHtml(canonical)}`)
  .replace(/(<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent=")[^"]*/, (_, start: string) => `${start}${escapeHtml(canonical)}`);

// Sitemaps

export type SitemapUrl = {
  readonly alternates?: readonly { readonly href: string; readonly hreflang: string }[];
  readonly image?: string;
  readonly lastmod?: string;
  readonly loc: string;
};

const xmlEscape = (text: string) => text
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/** One entry per locale for `path`, each listing every locale's address (hreflang). */
export const sitemapUrls = (
  site: SiteConfig,
  path: string,
  lastmod?: string,
  image?: string | null,
): SitemapUrl[] => {
  const alternates = alternatesFor(site, path);
  return site.locales.map((locale) => ({
    alternates: alternates.length ? alternates : undefined,
    image: isHttpUrl(image) ? image : undefined,
    lastmod,
    loc: localizedUrl(site, path, locale),
  }));
};

export const buildUrlset = (urls: readonly SitemapUrl[]) => [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...urls.map(({
    alternates = [], image, lastmod, loc,
  }) => [
    `  <url><loc>${xmlEscape(loc)}</loc>`,
    lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : '',
    ...alternates.map(({ href, hreflang }) => (
      `<xhtml:link rel="alternate" hreflang="${xmlEscape(hreflang)}" href="${xmlEscape(href)}"/>`
    )),
    image ? `<image:image><image:loc>${xmlEscape(image)}</image:loc></image:image>` : '',
    '</url>',
  ].join('')),
  '</urlset>',
  '',
].join('\n');
