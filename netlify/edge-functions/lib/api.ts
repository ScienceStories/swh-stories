/**
 * Read-only calls to the Stories Services API for the edge functions. The base URL, key and IDs
 * come from the site's environment variables (the same ones the Vite build reads); the key is never
 * logged or written into a page.
 */

export type ApiConfig = {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly collectionId?: number;
  readonly projectId?: number;
};

export class ApiNotFoundError extends Error {}

const toNumber = (value: string | undefined) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
};

export function readApiConfig(getEnv: (name: string) => string | undefined): ApiConfig | null {
  const baseUrl = getEnv('VITE_STORIES_SERVICES_API_BASE_URL')?.replace(/\/+$/, '');
  const apiKey = getEnv('VITE_STORIES_SERVICES_API_KEY');
  if (!baseUrl || !apiKey) return null;
  return {
    apiKey,
    baseUrl,
    collectionId: toNumber(getEnv('VITE_STORIES_SERVICES_COLLECTION_ID')),
    projectId: toNumber(getEnv('VITE_STORIES_SERVICES_PROJECT_ID')),
  };
}

/** GETs `path` (`/api/collections/1/`, say) with the key and `query`; `signal` aborts it. */
export async function getJson<T>(
  config: ApiConfig,
  path: string,
  query: Record<string, number | string | undefined>,
  signal: AbortSignal,
): Promise<T> {
  const url = new URL(`${config.baseUrl}${path}`);
  Object.entries({ ...query, 'api-key': config.apiKey }).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  });
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal });
  if (response.status === 404) throw new ApiNotFoundError(path);
  if (!response.ok) throw new Error(`Stories API ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

type StoriesListPage<T> = { readonly last_page?: number; readonly stories: T[] };

/** Every published story in a collection, read from the paginated story list. */
export async function getAllStories<T>(
  config: ApiConfig,
  collectionId: number,
  query: Record<string, string | undefined>,
  signal: AbortSignal,
  maxPages = 20,
): Promise<T[]> {
  const stories: T[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    // Sequential on purpose: each page tells how many more there are.
    const result = await getJson<StoriesListPage<T>>(
      config,
      `/api/collections/${collectionId}/stories/`,
      { ...query, page, page_size: 500 },
      signal,
    );
    stories.push(...result.stories);
    if (!result.last_page || page >= result.last_page) break;
  }
  return stories;
}
