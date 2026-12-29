import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { existsSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { metadata } from '@/app/layout';
import NotFound from '@/app/not-found';
import Home from '@/app/page';
import sitemap from '@/app/sitemap';
import Work from '@/app/work/[slug]/page';
import { mailto } from '@/components/Chrome';
import { CopyEmail } from '@/components/CopyEmail';
import { Outage } from '@/components/Outage';
import { SendLine } from '@/components/SendLine';
import { internship, projects } from '@/data/site';

vi.mock('next/font/google', () => ({ Hanken_Grotesk: () => ({ variable: '' }) }));
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

const NAMES = ['ClipSync', 'PrepRoom', 'Food Rescue Network', 'Go Reverse Proxy', 'IELTSPrep AI', 'ResQRoute', 'AurumQMS', 'Nine O’Clock Quiz'];
const spoken = () => screen.getByRole('status').textContent;
const work = async (slug: string) => render(await Work({ params: Promise.resolve({ slug }) }));
/* jsdom has no layout, so the tests say which kind of screen it is */
const media = (yes: (query: string) => boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ media: query, matches: yes(query), addEventListener() {}, removeEventListener() {} }));

test('the home page links each project once, with its picture already in the page', () => {
  render(<Home />);
  const section = within(screen.getByRole('region', { name: 'Projects' }));
  expect(section.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(NAMES);
  for (const [i, p] of projects.entries()) {
    const link = section.getByRole('link', { name: new RegExp(`^${NAMES[i]}`) });
    expect(link.getAttribute('href')).toBe(`/work/${p.slug}/`);
    for (const file of [...link.querySelectorAll('source, img')].flatMap((x) => x.getAttribute('srcset')!.split(', '))) expect(existsSync(`public${file.split(' ')[0]}`), file).toBe(true);
    expect(link.querySelector('.pic img')!.getAttribute('src')).toContain(p.slug);
  }
  expect(section.getByRole('link', { name: 'More on GitHub' }).getAttribute('href')).toBe('https://github.com/meetmehta0685');
});

const shown = () => [...document.querySelectorAll('.index [data-on] h3')].map((h) => h.textContent);
const point = (name: string) => fireEvent(screen.getByRole('heading', { name }), new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }));

test('pointing waits a moment for the first picture, then changes at once from row to row', async () => {
  vi.useFakeTimers();
  render(<Home />);
  expect(shown()).toEqual(['ClipSync']);
  point('ResQRoute');
  expect(shown()).toEqual(['ClipSync']);
  await act(async () => { await vi.advanceTimersByTimeAsync(130); });
  expect(shown()).toEqual(['ResQRoute']);
  point('PrepRoom');
  expect(shown()).toEqual(['PrepRoom']);
});

test('a finger never changes the picture', async () => {
  vi.useFakeTimers();
  render(<Home />);
  fireEvent(screen.getByRole('heading', { name: 'ResQRoute' }), new PointerEvent('pointerover', { bubbles: true, pointerType: 'touch' }));
  await act(async () => { await vi.advanceTimersByTimeAsync(300); });
  expect(shown()).toEqual(['ClipSync']);
});

test('staying on a project plays its demo once, and moving on stops it', async () => {
  vi.useFakeTimers();
  media((q) => q.includes('min-width: 960px'));
  const seen: ((e: { isIntersecting: boolean }[]) => void)[] = [];
  vi.stubGlobal('IntersectionObserver', class { constructor(f: (typeof seen)[number]) { seen.push(f); } observe() {} disconnect() {} });
  render(<Home />);
  const demo = () => document.querySelector<HTMLElement>('.show__live .stage__live')?.parentElement!.dataset.tile;
  const stay = async (ms: number) => { act(() => seen.at(-1)!([{ isIntersecting: true }])); await act(async () => { await vi.advanceTimersByTimeAsync(ms); }); vi.useRealTimers(); await act(async () => { await new Promise((ok) => setTimeout(ok, 300)); }); vi.useFakeTimers(); };
  expect(demo()).toBeUndefined();
  await stay(610);
  expect(demo()).toBe('clipsync');
  expect(screen.getByRole('button', { name: 'Stop' })).toBeTruthy();
  point('PrepRoom'); act(() => { vi.advanceTimersByTime(130); });
  expect([shown(), demo()]).toEqual([['PrepRoom'], undefined]);
  expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
  expect(screen.getByText('The next question quotes the last answer.')).toBeTruthy();
  const before = seen.length;
  point('ClipSync');
  expect(shown()).toEqual(['ClipSync']);
  expect(seen.length).toBe(before);
});

test('nothing on the home page plays by itself without motion', async () => {
  vi.useFakeTimers();
  media(() => true);
  render(<Home />);
  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(document.querySelector('.stage__live')).toBeNull();
});

test('the up and down arrows walk the projects and stop at both ends', async () => {
  const user = userEvent.setup();
  render(<Home />);
  const links = projects.map((p) => document.querySelector<HTMLElement>(`.index a[href="/work/${p.slug}/"]`)!);
  links[0]!.focus();
  await user.keyboard('{ArrowUp}');
  expect(document.activeElement).toBe(links[0]);
  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(document.activeElement).toBe(links[2]);
  links.at(-1)!.focus();
  await user.keyboard('{ArrowDown}');
  expect(document.activeElement).toBe(links.at(-1));
});

test('every circle is inside the part of the screenshot a phone shows, and has a note', () => {
  for (const { slug, shot } of projects) {
    if (!shot) continue;
    const { note, marks, close: c } = shot;
    expect(note && marks?.length && c, slug).toBeTruthy();
    for (const { x, y, w = 70, h = 26 } of marks!) expect([x - w / 2 >= c!.x, x + w / 2 <= c!.x + c!.w, y - h / 2 >= c!.y, y + h / 2 <= c!.y + c!.h], slug).toEqual([true, true, true, true]);
  }
});

test('the internship date is one value', () => {
  render(<Home />);
  expect(`${metadata.description}`).toContain(internship.from);
  expect(decodeURIComponent(mailto)).toContain(`Internship from ${internship.from}`);
  expect(screen.getByRole('contentinfo').textContent).toContain(`internship from ${internship.from}`);
});

test('a line is really encrypted on the way, and the empty line is refused', async () => {
  const user = userEvent.setup();
  render(<SendLine />);
  const field = screen.getByRole('textbox', { name: 'On laptop 1' });
  await user.clear(field);
  await user.type(field, 'नमस्ते from laptop 1{Enter}');
  await waitFor(() => expect(spoken()).toBe('Laptop 2 has the line, decrypted.'), { timeout: 3000 });
  const relay = document.querySelector('.send__relay code')!.textContent!;
  /* the text and the cipher's 16-byte seal */
  expect(atob(relay).length).toBe(new TextEncoder().encode('नमस्ते from laptop 1').length + 16);
  expect(document.querySelector('.send__there b')!.textContent).toBe('नमस्ते from laptop 1');
  await user.clear(field);
  await user.keyboard('{Enter}');
  expect(spoken()).toBe('Type a line to send.');
  expect(document.querySelector('.send__there b')).toBeNull();
});

const statuses = () => within(screen.getByRole('list', { name: 'Request log' })).getAllByRole('listitem').map((l) => l.dataset.status);

test('the proxy refuses requests after five errors, and focus stays on the button', async () => {
  vi.useFakeTimers();
  render(<Outage />);
  const button = screen.getByRole('button', { name: 'Take the server down' });
  button.focus();
  fireEvent.click(button);
  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(statuses()).toEqual(['502', '502', '502', '502', '502', '503', '503']);
  expect(spoken()).toMatch(/^After five errors/);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bring it back' }));
  fireEvent.click(button);
  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(statuses().slice(-3)).toEqual(['200', '200', '200']);
  expect(document.activeElement).toBe(button);
});

test('without motion the log is complete at once', () => {
  media((q) => q.includes('reduce'));
  render(<Outage />);
  fireEvent.click(screen.getByRole('button'));
  expect(statuses()).toHaveLength(7);
  expect(spoken()).toMatch(/^After five errors/);
});

test('a blocked clipboard says so and selects the address', async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new DOMException('no', 'NotAllowedError'));
  render(<CopyEmail href="mailto:x" />);
  await user.click(screen.getByRole('button', { name: 'Copy email' }));
  expect(spoken()).toMatch(/blocked the copy/);
  expect(getSelection()?.toString()).toBe(screen.getByRole('link').textContent);
});

test('Contact on the 404 page has somewhere to go', () => {
  const { container } = render(<NotFound />);
  const href = screen.getByRole('link', { name: 'Contact' }).getAttribute('href')!;
  expect(container.querySelector(href)).toBeTruthy();
});

test('each demo is only on its own page', async () => {
  for (const p of projects) {
    const { unmount } = await work(p.slug);
    expect(!!screen.queryByRole('button', { name: 'Send' }), p.slug).toBe(p.slug === 'clipsync');
    expect(!!screen.queryByRole('button', { name: 'Take the server down' }), p.slug).toBe(p.slug === 'go-reverse-proxy');
    unmount();
  }
});

test('every project page has its steps, code, limits, share picture and place in the sitemap', async () => {
  for (const [i, p] of projects.entries()) {
    expect(p.steps.length).toBeGreaterThanOrEqual(3);
    expect(p.steps.length).toBeLessThanOrEqual(5);
    const { unmount } = await work(p.slug);
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent).slice(-3, -1)).toEqual(['Code to read first', 'Known limits']);
    expect(screen.getByRole('link', { name: 'Read the code' }).getAttribute('href')).toBe(p.code);
    expect(!!screen.queryByRole('link', { name: 'Open live site' })).toBe(!!p.live);
    expect(screen.getByRole('link', { name: /^Next project/ }).getAttribute('href')).toBe(`/work/${projects[(i + 1) % projects.length]!.slug}/`);
    expect(existsSync(`public/share/${p.slug}.jpg`), p.slug).toBe(true);
    expect(sitemap().some((s) => s.url.endsWith(`/work/${p.slug}/`)), p.slug).toBe(true);
    unmount();
  }
});
