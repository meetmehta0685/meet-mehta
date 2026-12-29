import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getDocumentProxy } from 'unpdf';
import { person } from './site';

/* Reads the résumé PDFs while the site is being built, so the résumé page always says what the PDF says and there is
   no second copy to keep up to date. It relies on how the résumés are laid out: a centred top, headings of one bold
   word, entries that start with a bold line, and bullets. If a new PDF does not fit, or a single letter would go
   missing, the build stops and says so. */

export type Bit = { text: string; href?: string };
export type Entry = { title: Bit[]; aside: Bit[]; sub: Bit[]; subAside: Bit[]; points: Bit[][] };
export type Section = { title: string; text: Bit[]; entries: Entry[]; pairs: { label: string; text: Bit[] }[] };
export type Resume = { name: string; headline: string[]; contact: Bit[]; sections: Section[] };

type Run = { text: string; x: number; end: number; font: string; href?: string };
type Line = { left: Run[]; right: Run[] };
type Item = { str: string; transform: number[]; width: number; fontName: string };

const GAP = 20; /* more empty space than this inside a line means its right-hand side starts */

async function lines(file: string): Promise<Line[]> {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(join(process.cwd(), 'public', file))));
  const all: Line[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const links = (await page.getAnnotations()).filter((a) => a.url).map((a) => ({ href: a.url as string, rect: a.rect as number[] }));
    const rows = new Map<number, Run[]>();
    for (const i of (await page.getTextContent()).items as Item[]) {
      if (!i.str?.trim()) continue;
      const x = i.transform[4]!, y = i.transform[5]!;
      const key = [...rows.keys()].find((k) => Math.abs(k - y) < 3) ?? y;
      const row = rows.get(key) ?? [];
      rows.set(key, row);
      const over = links.filter((l) => l.rect[1]! - 1 < y + 3 && l.rect[3]! > y + 3);
      /* word by word, because a link may cover only part of a line */
      let at = 0;
      for (const word of i.str.split(/(?<=\s)/)) {
        const mid = x + ((at + word.trimEnd().length / 2) / i.str.length) * i.width;
        const from = x + (at / i.str.length) * i.width;
        at += word.length;
        const href = over.find((l) => mid > l.rect[0]! && mid < l.rect[2]!)?.href, last = row.at(-1);
        if (last && last.font === i.fontName && last.href === href && from - last.end < 1.5) { last.text += word; last.end = x + (at / i.str.length) * i.width; }
        else row.push({ text: word, x: from, end: x + (at / i.str.length) * i.width, font: i.fontName, href });
      }
    }
    for (const [, row] of [...rows].sort((a, b) => b[0] - a[0])) {
      row.sort((a, b) => a.x - b.x);
      const cut = row.findIndex((r, i) => i > 0 && r.x - row[i - 1]!.end > GAP);
      all.push(cut < 0 ? { left: row, right: [] } : { left: row.slice(0, cut), right: row.slice(cut) });
    }
  }
  return all;
}

const plain = (runs: Bit[]) => runs.map((r) => r.text).join('');
const letters = (s: string) => s.replace(/[\s|•-]/g, '');
const words = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? [];

/* A line that ends in a hyphen was either broken inside a word (manage-ment) or at a real hyphen (database-backed).
   It is a real one when both halves are words the résumés use on their own. */
function append(into: Bit[], more: Run[], known: Set<string>) {
  for (const [i, r] of more.entries()) {
    const last = into.at(-1);
    let gap = '';
    if (last) {
      const before = last.text.match(/([a-z]+)-$/i)?.[1]?.toLowerCase(), after = r.text.match(/^[a-z]+/i)?.[0].toLowerCase();
      if (i === 0 && before && after) { if (!known.has(before) || !known.has(after)) last.text = last.text.slice(0, -1); }
      /* a change of font inside a word is not a space */
      else if (!/\s$/.test(last.text) && !/^\s/.test(r.text) && !(i > 0 && r.x - more[i - 1]!.end < 1)) gap = ' ';
    }
    if (last && last.href === r.href) last.text += gap + r.text;
    else { if (last && gap) last.text += gap; into.push({ text: r.text, href: r.href }); }
  }
}

function parse(file: string, all: Line[], known: Set<string>): Resume {
  const stop = (why: string): never => { throw new Error(`${file} cannot be shown on the résumé page: ${why}. See src/data/resume.ts.`); };
  const first = all.findIndex((l) => plain(l.left).trim() === 'Summary');
  if (first < 0) stop('there is no "Summary" heading');
  const bold = all[first]!.left[0]!.font;
  const flat = (l: Line) => [...l.left, ...l.right];

  const r: Resume = { name: plain(all[0]!.left).trim(), headline: plain(flat(all[1]!)).split('|').map((s) => s.trim()), contact: [], sections: [] };
  for (const l of all.slice(2, first)) {
    for (const run of flat(l)) for (const text of run.text.split('|')) if (text.trim()) r.contact.push({ text: text.trim(), href: run.href });
  }

  let entry: Entry | undefined, open: Bit[] | undefined;
  for (const l of all.slice(first)) {
    const head = l.left[0]!, text = plain(l.left).trim(), strong = head.font === bold;
    if (strong && l.left.length === 1 && !l.right.length && /^[A-Z][a-z]+$/.test(text)) {
      r.sections.push({ title: text, text: [], entries: [], pairs: [] });
      entry = open = undefined;
      continue;
    }
    const s = r.sections.at(-1)!;
    const bits = (runs: Run[]) => { const b: Bit[] = []; append(b, runs, known); return b; };
    if (strong && /:$/.test(head.text.trim())) { open = bits(l.left.slice(1)); s.pairs.push({ label: head.text.trim().slice(0, -1), text: open }); }
    else if (strong) { entry = { title: bits(l.left), aside: bits(l.right), sub: [], subAside: [], points: [] }; s.entries.push(entry); open = undefined; }
    else if (head.text.trim().startsWith('•')) {
      if (!entry) stop(`a bullet in ${s.title} belongs to nothing`);
      const rest = l.left.map((run, i) => (i ? run : { ...run, text: run.text.replace(/^\s*•\s*/, '') })).filter((run) => run.text);
      open = bits(rest); entry!.points.push(open);
    }
    else if (open) append(open, flat(l), known);
    else if (entry && !entry.sub.length) { entry.sub = bits(l.left); entry.subAside = bits(l.right); }
    else { append(s.text, flat(l), known); open = s.text; }
  }

  const source = letters(all.map((l) => plain(flat(l))).join(''));
  const shown = letters([r.name, ...r.headline, ...r.contact.map((c) => c.text), ...r.sections.flatMap((s) => [s.title, plain(s.text), ...s.entries.flatMap((e) => [e.title, e.aside, e.sub, e.subAside, ...e.points].map(plain)), ...s.pairs.flatMap((p) => [`${p.label}:`, plain(p.text)])])].join(''));
  if (source !== shown) { const i = [...source].findIndex((c, k) => c !== shown[k]); stop(`the text differs near "${source.slice(Math.max(0, i - 20), i + 20)}"`); }
  return r;
}

let read: Promise<Map<string, Resume>> | undefined;
export function resumes() {
  return (read ??= (async () => {
    const files = person.resumes.map((r) => r.pdf);
    const all = await Promise.all(files.map(lines));
    /* halves of broken words do not count as words */
    const known = new Set(all.flat().flatMap((l) => words(plain([...l.left, { text: ' ' }, ...l.right]).replace(/^[a-z]+\b/, '').replace(/[a-z]+-\s*$/i, ''))));
    return new Map(files.map((f, i) => [f, parse(f, all[i]!, known)]));
  })());
}
