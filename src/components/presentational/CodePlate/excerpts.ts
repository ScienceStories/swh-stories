import data from '../../../data/code-excerpts.json';

/** A run of code and what it is: comment, keyword, number, string or plain text. */
export type TokenKind = 'c' | 'k' | 'n' | 's' | 't';

export type Token = {
  /** Where in its line it starts. */
  readonly column: number;
  readonly kind: TokenKind;
  readonly text: string;
};

type StoredExcerpt = Omit<Excerpt, 'columns' | 'lines'> & {
  readonly lines: readonly (readonly (readonly [TokenKind, string])[])[];
};

export type Excerpt = {
  readonly collection: string;
  /** How wide its longest line sets, in monospaced columns. */
  readonly columns: number;
  readonly file: string;
  readonly firstLine: number;
  readonly lines: readonly (readonly Token[])[];
  readonly program: string;
  readonly storyId: string;
  readonly swhid: string;
  readonly url: string;
};

// Tamil and Devanagari fall back to fonts that set wider than one column a letter.
const WIDE_LETTER = 1.5;

const segmenter = typeof Intl.Segmenter === 'undefined' ? null : new Intl.Segmenter();

const toLetters = (text: string) => (
  segmenter ? Array.from(segmenter.segment(text), ({ segment }) => segment) : Array.from(text)
);

const isWide = (letter: string) => (letter.codePointAt(0) ?? 0) > 0x7f;

export const countLetters = (text: string) => toLetters(text).length;

const measure = (line: readonly Token[]) => toLetters(line.map(({ text }) => text).join(''))
  .reduce((width, letter) => width + (isWide(letter) ? WIDE_LETTER : 1), 0);

const toTokens = (line: StoredExcerpt['lines'][number]): Token[] => {
  let column = 0;
  return line.map(([kind, text]) => {
    const token = { column, kind, text };
    column += text.length;
    return token;
  });
};

/** The excerpts in scripts/refresh-archive-data.mjs, by program name. */
export const EXCERPTS: readonly Excerpt[] = (data as unknown as StoredExcerpt[])
  .map((excerpt) => {
    const lines = excerpt.lines.map(toTokens);
    return { ...excerpt, columns: Math.ceil(Math.max(...lines.map(measure))), lines };
  })
  .sort((a, b) => a.program.localeCompare(b.program));

// The one whose code is a picture: the disks of the Tower of Hanoi.
export const FIRST_EXCERPT = Math.max(0, EXCERPTS.findIndex(({ storyId }) => storyId === 'Q6507148'));
