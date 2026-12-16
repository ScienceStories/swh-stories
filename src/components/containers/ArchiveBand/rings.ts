/**
 * The Software Heritage mark carried outward: rings of code brackets around one center, opening
 * and closing by turns, each the same share larger than the one inside it.
 */
const SPOKES = 18;
const RING_COUNT = 6;
const GROWTH = 1.46;

// Drawn at one size, in a box just large enough for it; the ring's own size comes from its style.
export const RING_VIEW_BOX = '-50 -50 100 100';

const OPENING = 'M -5.4 -38.5 L 0 -47 L 5.4 -38.5';
const CLOSING = 'M -5.4 -46.5 L 0 -38 L 5.4 -46.5';

export type Ring = {
  readonly angles: readonly number[];
  readonly d: string;
  /** From the center out. */
  readonly index: number;
  /** Its width, as a share of the widest ring's. */
  readonly size: number;
};

export const RINGS: readonly Ring[] = Array.from({ length: RING_COUNT }, (_, index) => ({
  // Every other ring sits in the gaps of the one before it.
  angles: Array.from({ length: SPOKES }, (__, spoke) => (
    ((spoke + (index % 2 ? 0.5 : 0)) * 360) / SPOKES
  )),
  d: index % 2 ? CLOSING : OPENING,
  index,
  size: GROWTH ** (index - (RING_COUNT - 1)),
}));
