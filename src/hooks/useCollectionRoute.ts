import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import useStore from './useStore';

/**
 * The collection the current route names, by ID or slug. Once its slug is known, an address that
 * uses the ID is replaced with the one that uses the slug.
 */
export default function useCollectionRoute() {
  const { collectionId: routeId, storyId } = useParams();
  const { hash, search } = useLocation();
  const navigate = useNavigate();
  const { data, nav } = useStore();

  const { data: collections, error, loading } = data.orderedCollectionsState;
  const isKnown = nav.hasCollectionRoute(routeId);
  const isPending = Boolean(routeId) && !isKnown && !error && (loading || !collections);
  const collectionId = isKnown ? nav.resolveCollectionId(routeId) : undefined;
  const slug = nav.getCollectionSlug(collectionId);
  const collectionName = data.getCollectionManifestState(collectionId).data?.collection.name
    || collections?.find((item) => item.collectionId === collectionId)?.collection.name;

  useEffect(() => {
    if (!slug || routeId === slug) {
      return;
    }
    const path = [slug, storyId].filter(Boolean).join('/');
    void navigate(`/${path}${search}${hash}`, { replace: true });
  }, [hash, navigate, routeId, search, slug, storyId]);

  return {
    collectionId, collectionName, isKnown, isPending, slug,
  };
}
