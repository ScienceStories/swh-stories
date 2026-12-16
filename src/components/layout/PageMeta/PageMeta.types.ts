export interface PageMetaProps {
  /** Falls back to the site's description. */
  readonly description?: string;
  /** An absolute image URL for link previews; falls back to the site's share image. */
  readonly image?: string;
  /** False for pages search engines should leave out (not found, errors). */
  readonly isIndexed?: boolean;
  /** The page's own address, when other addresses show it too; defaults to the current path. */
  readonly path?: string;
  /** The full title, as the tab shows it. */
  readonly title: string;
}
