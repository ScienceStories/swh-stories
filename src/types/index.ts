import type { Collection, Story } from 'react-stories-api/types';

export type ManifestCollectionId = string;
export type ManifestStoryId = string;

export type CollectionsManifestItem = {
  readonly id: ManifestCollectionId;
};

export type CollectionsManifest = {
  readonly collections: CollectionsManifestItem[];
};

export type CollectionManifest = {
  readonly collection: Collection;
  readonly collectionId: ManifestCollectionId;
};

export type StoryManifest = Story;

/** A story as the search lists it, with the collection it belongs to. */
export type ProgramListing = {
  readonly collectionId: ManifestCollectionId;
  readonly collectionName: string;
  readonly description: string;
  readonly id: ManifestStoryId;
  readonly image: string | null;
  readonly label: string;
};

export class CollectionsDataError extends Error {
  readonly code?: number;

  readonly url: string;

  constructor(message: string, url: string, code?: number) {
    super(message);
    this.name = 'CollectionsDataError';
    this.code = code;
    this.url = url;
  }
}
