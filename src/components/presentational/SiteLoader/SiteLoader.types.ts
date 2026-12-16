export type SiteLoaderKind = 'collection' | 'story';

export type SiteLoaderProps = {
  /** The copy the app keeps on screen after the SDK's loading page has gone. */
  readonly isHeld?: boolean;
  /** The page that follows, which comes into focus as this one leaves. */
  readonly kind: SiteLoaderKind;
  readonly label: string;
};
