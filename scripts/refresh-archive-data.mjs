// Writes what the home page shows from the Software Heritage archive: src/data/code-excerpts.json,
// passages of programs in the collections, and src/data/archive-counts.json, how much the archive
// holds and the day it was asked. The archive checks browsers for bots before its API answers, so
// the site can't ask it from the page.
//
//   node scripts/refresh-archive-data.mjs
//
// Each file is named by its SWHID, which is computed from its contents, so a passage can never
// change under its citation. To add one: find the file in the archive, copy its `swh:1:cnt:` ID,
// and add an entry below with the lines to show. Runs only when someone asks for it; the site
// itself never reads the archive's files.
import { writeFile } from 'node:fs/promises';
import process from 'node:process';

const API = 'https://archive.softwareheritage.org/api/1';
const COUNTS_OUTPUT = new URL('../src/data/archive-counts.json', import.meta.url);
const OUTPUT = new URL('../src/data/code-excerpts.json', import.meta.url);

const FORTRAN = ['CONTINUE', 'DIMENSION', 'DO', 'END', 'FORMAT', 'GO', 'IF', 'READ', 'STOP', 'TO', 'WRITE'];
const LISP = ['defstruct', 'defun', 'defvar', 'if', 'progn', 'setq', 'unless', 'vref'];
const TAMIL = ['assert', 'range', 'ஆனால்', 'இல்', 'இல்லைஆனால்', 'ஒவ்வொன்றாக', 'பதிப்பி', 'முடி'];
const URDU = ['agar', 'kaam', 'likho', 'wapas', 'warna', 'warnaagar'];
const VEDIC = ['अथ', 'न', 'पर्यन्त', 'प्रारंभ', 'फल', 'मम', 'मान', 'यदि', 'वद', 'विधि'];

// `comment` starts a comment; `quote` opens and closes a string; `tab` is the file's tab stop.
const EXCERPTS = [
  {
    collection: 'inria', comment: ';', file: 'hanoi.ll', keywords: LISP, lines: [37, 51],
    program: 'Le Lisp', quote: '"', storyId: 'Q6507148',
    swhid: 'swh:1:cnt:01edf6083813abe89e16b57fc31196c9ad1f41cc', tab: 8,
  },
  {
    collection: 'india', comment: '#', file: 'euler1.n', keywords: TAMIL, lines: [4, 15],
    program: 'Ezhil', quote: '"', storyId: 'Q12975625',
    swhid: 'swh:1:cnt:5364b6c0dfe851f6b3d03358b93fceda7d988e91', tab: 4,
  },
  {
    collection: 'pisa', file: 'TWO_VOICES_RANDOM_MUSIC.FOR', keywords: FORTRAN, lines: [1, 14],
    program: 'TAUmus', quote: "'", storyId: 'Q107316563',
    swhid: 'swh:1:cnt:839e5d7d04015628d61d6192d7bd56ba9e12d644', tab: 6,
  },
  {
    collection: 'india', comment: '#', file: 'helloworld.ved', keywords: VEDIC, lines: [16, 27],
    program: 'Vedic', quote: '"', storyId: 'Q140469935',
    swhid: 'swh:1:cnt:040232bfa285316ebbd9f45eee08b7a0f4e6a02a', tab: 4,
  },
  {
    collection: 'india', comment: '//', file: 'hello.js', keywords: URDU, lines: [34, 44],
    program: 'UrduScript', quote: '"', storyId: 'Q113986978',
    swhid: 'swh:1:cnt:4e5767509b5ad6afef4312e713314f7d5666819e', tab: 4,
  },
];

const expandTabs = (line, tab) => {
  let out = '';
  for (const char of line) {
    out += char === '\t' ? ' '.repeat(tab - (out.length % tab)) : char;
  }
  return out.trimEnd();
};

// A word in any script: letters, combining marks (Tamil and Devanagari vowels) and digits.
const WORD = /[\p{L}\p{M}_][\p{L}\p{M}\p{N}_-]*/uy;
const NUMBER = /\p{Nd}+(?:\.\p{Nd}+)?/uy;

// Splits a line into [kind, text] tokens: c(omment), k(eyword), n(umber), s(tring) or t(ext).
const tokenize = (line, { comment, keywords, quote }) => {
  const tokens = [];
  const push = (kind, text) => {
    const last = tokens.at(-1);
    if (last && last[0] === kind) {
      last[1] += text;
    } else {
      tokens.push([kind, text]);
    }
  };
  let index = 0;
  while (index < line.length) {
    const rest = line.slice(index);
    if (comment && rest.startsWith(comment)) {
      push('c', rest);
      break;
    }
    if (rest.startsWith(quote)) {
      const end = line.indexOf(quote, index + 1);
      const text = line.slice(index, end < 0 ? line.length : end + 1);
      push('s', text);
      index += text.length;
      continue;
    }
    WORD.lastIndex = index;
    const word = WORD.exec(line)?.[0];
    if (word) {
      push(keywords.includes(word) ? 'k' : 't', word);
      index += word.length;
      continue;
    }
    NUMBER.lastIndex = index;
    const number = NUMBER.exec(line)?.[0];
    if (number) {
      push('n', number);
      index += number.length;
      continue;
    }
    push('t', line[index]);
    index += 1;
  }
  return tokens;
};

const readContent = async (swhid) => {
  const hash = swhid.split(':')[3];
  const response = await fetch(`${API}/content/sha1_git:${hash}/raw/`);
  if (!response.ok) {
    throw new Error(`${swhid}: ${response.status} ${response.statusText}`);
  }
  return response.text();
};

const excerpts = [];
for (const { lines: [from, to], tab, ...entry } of EXCERPTS) {
  const { comment, keywords, quote, ...record } = entry;
  // One at a time, so the archive is asked no faster than a reader would ask it.
  const source = await readContent(entry.swhid);
  excerpts.push({
    ...record,
    firstLine: from,
    lines: source.split(/\r?\n/).slice(from - 1, to)
      .map((line) => tokenize(expandTabs(line, tab), { comment, keywords, quote })),
    url: `https://archive.softwareheritage.org/${entry.swhid};lines=${from}-${to}`,
  });
}

await writeFile(OUTPUT, `${JSON.stringify(excerpts, null, 2)}\n`);

const countsResponse = await fetch(`${API}/stat/counters/`);
if (!countsResponse.ok) {
  throw new Error(`Counters: ${countsResponse.status} ${countsResponse.statusText}`);
}
const { content: files, origin: projects } = await countsResponse.json();
const counts = { date: new Date().toISOString().slice(0, 10), files, projects };
await writeFile(COUNTS_OUTPUT, `${JSON.stringify(counts, null, 2)}\n`);

process.stdout.write(`Wrote ${excerpts.length} excerpts and the archive's counts\n`);
