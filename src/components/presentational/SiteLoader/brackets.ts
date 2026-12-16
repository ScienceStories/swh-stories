import { ramp } from '../../../configs/designTokens';

/**
 * A wheel of angle brackets in the Software Heritage colors, drawn for the loading and status
 * pages: an outer ring pointing out and an inner ring pointing in, as code opens and closes.
 */
export const VIEW_BOX = '-50 -50 100 100';

const SPOKES = 12;

// The ramp runs out and back around the wheel, so it meets itself at the top without a seam.
const colorAt = (turn: number) => {
  const position = (turn <= 0.5 ? turn * 2 : 2 - (turn * 2)) * (ramp.length - 1);
  return ramp[Math.round(position)];
};

export type Bracket = {
  readonly angle: number;
  readonly color: string;
  readonly d: string;
  /** Its place in the drawing, from 0 to 1 around the wheel. */
  readonly order: number;
};

const ring = (d: string, offset: number): Bracket[] => (
  Array.from({ length: SPOKES }, (_, spoke) => {
    const order = (spoke + offset) / SPOKES;
    return {
      angle: order * 360, color: colorAt(order), d, order,
    };
  })
);

export const BRACKETS: readonly Bracket[] = [
  ...ring('M -6.5 -34 L 0 -43 L 6.5 -34', 0),
  ...ring('M -5 -27 L 0 -19.5 L 5 -27', 0.5),
].sort((a, b) => a.order - b.order);
