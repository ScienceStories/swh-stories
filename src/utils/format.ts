type Translate = (key: string) => string;

/** How many stories a collection holds, in words; nothing when the count isn't known. */
export const formatStoryCount = (t: Translate, count?: number | null) => {
  if (count === undefined || count === null) {
    return '';
  }
  return count === 1 ? t('collection.story') : t('collection.stories').replace('{count}', String(count));
};
