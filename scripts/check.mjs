/* Holds the site to its own rules (DESIGN.md). Run after `npm run build`.
   1. The stylesheet: gaps, corners, speeds and type sizes come from the tokens.
   2. The built pages, in a real browser: everything starts on a column, nothing scrolls sideways or jumps,
      targets are big enough for a finger, lines are not too long, and text is readable against its ground.
   Uses the Chrome on this machine. `ENGINE=webkit` uses Safari's engine (`npx playwright-core install webkit`). */
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import playwright from 'playwright-core';

const wrong = [];

/* ---- stylesheet ---- */
const file = 'src/app/globals.css';
const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
let scope = '';
css.split('\n').forEach((line, i) => {
  if (/^\s*:root \{/.test(line)) scope = 'root';
  if (scope !== 'root') {
    const say = (what) => wrong.push(`${file}:${i + 1} ${what}`);
    for (const [, prop, value] of line.matchAll(/(?<![\w-])((?:margin|padding|scroll-margin|scroll-padding)(?:-[a-z]+)*|gap|row-gap|column-gap|font|font-size|border-radius|border-[a-z]+-[a-z]+-radius|transition(?:-duration)?|animation(?:-duration)?)\s*:\s*([^;}]+)/g)) {
      if (/^(margin|padding|scroll|gap|row|column)/.test(prop)) { for (const n of value.match(/(?<![\w.])\d*\.?\d+px/g) ?? []) if (parseFloat(n) > 2) say(`${prop}: ${n} is not a space token`); }
      else if (/radius/.test(prop)) { if (/\dpx/.test(value)) say(`${prop}: ${value} is not a corner token`); }
      else if (/^font/.test(prop)) { if (/\d(px|rem)\b/.test(value)) say(`${prop}: ${value} is not a type token`); }
      else if (/\d(ms|s)\b/.test(value.replace(/\b0s\b/g, ''))) say(`${prop}: ${value} is not a speed token`);
      if (/^transition/.test(prop) && /\ball\b/.test(value)) say('transition: all');
    }
  }
  if (scope === 'root' && /^\s*\}/.test(line)) scope = '';
});

/* ---- pages ---- */
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png' };
if (!existsSync('out/index.html')) { console.error('No out/ folder. Run `npm run build` first.'); process.exit(1); }
const server = createServer((q, r) => {
  let p = join('out', new URL(q.url, 'http://x').pathname);
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  const found = existsSync(p);
  if (!found) p = 'out/404.html';
  r.writeHead(found ? 200 : 404, { 'content-type': types[extname(p)] ?? 'application/octet-stream' });
  createReadStream(p).pipe(r);
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const engine = process.env.ENGINE ?? 'chromium';
const browser = await playwright[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});

const measure = () => {
  const bad = [], name = (e) => `${e.tagName.toLowerCase()}${e.classList[0] ? `.${e.classList[0]}` : ''} "${e.textContent.trim().slice(0, 24)}"`;
  const skip = '.tile, .sr, .shards, .lines, .skip, .chunks__picture';
  const shown = [...document.querySelectorAll('body *')].filter((e) => !e.closest(skip) && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');

  const over = document.documentElement.scrollWidth - innerWidth;
  if (over > 0) bad.push(`scrolls sideways by ${over}px`);

  /* columns: blocks of text, pictures and buttons at the start of a line */
  const root = getComputedStyle(document.documentElement), wrap = document.querySelector('.wrap').getBoundingClientRect();
  const cols = Number(root.getPropertyValue('--cols')), probe = Object.assign(document.createElement('i'), { style: 'position:absolute;width:var(--gutter)' });
  document.body.append(probe); const gutter = probe.getBoundingClientRect().width; probe.remove();
  const step = (wrap.width + gutter) / cols, lines = Array.from({ length: cols }, (_, i) => wrap.left + i * step), ends = lines.map((l) => l + step - gutter);
  const on = (v, list) => list.some((l) => Math.abs(l - v) < 1);
  for (const e of document.querySelectorAll('h2, h3, h4, .entry p, .card__text > p, .top > p, .tools dt, .tools dd, .built dt, .built dd, .frame, .portrait, .chunks__picture, .chunks__text > *, .work__text > *, .opening__text > :not(.try), .prose, .shot, .next__text, .close__mail, .close__links')) {
    const r = e.getBoundingClientRect();
    if (r.width && !on(r.left, lines)) bad.push(`${name(e)} starts at ${r.left.toFixed(1)}, not on a column`);
  }
  for (const e of document.querySelectorAll('.frame, .portrait, .shot, .when, .chunks__picture, .stage figcaption')) {
    const r = e.getBoundingClientRect();
    if (r.width && !on(r.right, ends)) bad.push(`${name(e)} ends at ${r.right.toFixed(1)}, not on a column`);
  }
  /* neighbours: the same line of two cards is level */
  const half = [...document.querySelectorAll('.card--half')];
  if (cols > 4) for (let i = 0; i < half.length; i += 2) for (const s of ['h3', '.kind', '.card__about', '.card__stack', '.card__links']) {
    const [a, b] = [half[i], half[i + 1]].map((c) => c.querySelector(s).getBoundingClientRect().top);
    if (Math.abs(a - b) > 0.6) bad.push(`${s} is not level across ${half[i].querySelector('h3').textContent} and its neighbour`);
  }

  const marks = [...document.querySelectorAll('.ink')].filter((e) => e.getClientRects().length).length;
  if (marks > 1) bad.push(`${marks} pen marks on one page`);

  const sizes = new Set();
  const lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const e of shown) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    const s = getComputedStyle(e);
    if (!e.closest('.btn, .switch')) { const c = (lum(s.color) + 0.05) / 0.05; if (c < 4.5) bad.push(`${name(e)} has contrast ${c.toFixed(1)}`); }
    sizes.add(s.fontSize);
    if (e.matches('p, dd, li')) {
      const g = document.createRange(); g.selectNodeContents(e);
      const rows = new Set([...g.getClientRects()].map((r) => Math.round(r.bottom / 8))).size;
      if (rows > 1 && e.textContent.length / rows > 80) bad.push(`${name(e)} has lines of about ${Math.round(e.textContent.length / rows)} letters`);
    }
  }
  if (sizes.size > 6) bad.push(`${sizes.size} type sizes: ${[...sizes].join(', ')}`);

  /* 44px: 21px above and below the middle still belongs to the target */
  for (const e of document.querySelectorAll('main a, main button, footer a, footer button, header nav a, header nav button')) {
    if (!e.getClientRects().length) continue;
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (e.closest('h3')) continue; /* the whole card */
    for (const d of [-21, 21]) { const hit = document.elementFromPoint(x, y + d); if (!hit || !(e === hit || e.contains(hit))) { bad.push(`${name(e)} is under 44px tall`); break; } }
  }
  scrollTo({ top: 0, behavior: 'instant' });
  if (window.moved > 0.005) bad.push(`layout moved while loading (${window.moved.toFixed(3)})`);
  return bad;
};

/* where the ink of a large heading starts, against the column it sits on: 0 to 2.5px, as in the text under it */
const ink = async (page) => {
  const bad = [];
  for (const h of await page.locator('h1, h2, .card--lead h3 a, .next__text > b').all()) {
    await h.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const box = await h.evaluate((e) => { const r = (e.closest('h1, h2, .card__text, .next__text')).getBoundingClientRect(), q = e.getBoundingClientRect(), line = parseFloat(getComputedStyle(e).lineHeight); return { left: r.left + (e.matches('.name') ? parseFloat(getComputedStyle(e).fontSize) * 0.06 : 0), top: q.top, line, text: e.textContent.slice(0, 20) }; });
    const x = Math.floor(box.left) - 10;
    if (x < 0) continue;
    if (box.top < 0 || !box.line) { bad.push(`could not see the heading "${box.text}" (${box.top.toFixed(0)}, ${box.line})`); continue; }
    const shot = await page.screenshot({ clip: { x, y: box.top, width: 40, height: box.line }, scale: 'device' });
    const at = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode();
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0);
      const d = c.getImageData(0, 0, img.width, img.height).data;
      for (let i = 0; i < img.width; i++) for (let j = 0; j < img.height; j++) if (d[(j * img.width + i) * 4] > 110) return i * 40 / img.width;
      return -1;
    }, `data:image/png;base64,${shot.toString('base64')}`);
    const off = x + at - box.left;
    if (process.env.INK) console.log(box.text, off.toFixed(1));
    if (off < 0 || off > 2.5) bad.push(`the ink of "${box.text}" starts ${off.toFixed(1)}px from its column`);
  }
  return bad;
};

const pages = ['/', '/work/food-rescue-network/', '/work/clipsync/', '/work/preproom/', '/work/resqroute/', '/work/ieltsprep-ai/', '/work/aurum-qms/', '/resume/', '/resume/sde/', '/work/clpsync/', `/${'long'.repeat(60)}/`];
const widths = [320, 390, 768, 1024, 1440];
await Promise.all(widths.map(async (width) => {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, hasTouch: width < 800, reducedMotion: 'reduce', deviceScaleFactor: width === 1440 ? 2 : 1 });
  const page = await context.newPage();
  await page.addInitScript(() => { window.moved = 0; try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.moved += e.value; })).observe({ type: 'layout-shift', buffered: true }); } catch { /* not in every browser */ } });
  page.on('pageerror', (e) => wrong.push(`${width}px error: ${e.message}`));
  for (const path of pages) {
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    for (const b of await page.evaluate(measure)) wrong.push(`${width}px ${path} ${b}`);
    if (width === 1440) for (const b of await ink(page)) wrong.push(`${path} ${b}`);
  }
  await context.close();
}));
await browser.close();
server.close();

const seen = [...new Set(wrong)];
if (seen.length) { console.error(seen.join('\n')); console.error(`\n${seen.length} broken ${seen.length === 1 ? 'rule' : 'rules'}`); process.exit(1); }
console.log(`Every rule holds: ${pages.length} pages at ${widths.length} widths (${engine}).`);
