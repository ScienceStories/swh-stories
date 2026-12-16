import type { ProgramListing } from '../../../types';

// Compared without accents or capitals, so "universita" finds "Università".
const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const toHaystack = ({
  collectionName, description, id, label,
}: ProgramListing) => normalize([label, description, collectionName, id].join(' '));

// Names that start with the search, then names that contain it, then everything else.
const rank = (program: ProgramListing, query: string) => {
  const label = normalize(program.label);
  if (label.startsWith(query)) return 0;
  return label.includes(query) ? 1 : 2;
};

/** The programs matching every word of the search, names first; all of them for an empty one. */
export default function searchPrograms(programs: readonly ProgramListing[], search: string) {
  const query = normalize(search.trim());
  if (!query) {
    return [...programs];
  }
  const words = query.split(/\s+/);
  return programs
    .filter((program) => {
      const haystack = toHaystack(program);
      return words.every((word) => haystack.includes(word));
    })
    .sort((a, b) => rank(a, query) - rank(b, query));
}
