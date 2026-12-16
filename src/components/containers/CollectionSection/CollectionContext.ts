import { createContext } from 'react';

/** The collection a section shows, and whether its header links on to the collection's own page. */
export type CollectionContextValue = {
  readonly collectionId: string;
  readonly hasPageLink: boolean;
};

// The SDK renders the header slot without props, so the slot reads the collection from here.
const CollectionContext = createContext<CollectionContextValue | null>(null);

export default CollectionContext;
