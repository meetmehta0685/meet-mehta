import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAgent } from '@ui-sdk/react/agent';
import { expect, test } from 'vitest';
import { Footer, Header } from '@/components/Chrome';
import { Outage } from '@/components/Outage';
import { Resume } from '@/components/Resume';
import { SendLine } from '@/components/SendLine';
import { Stage } from '@/components/Stage';
import { person } from '@/data/site';
import { paintFirst } from '@/data/theme';

const agent = createAgent();

test('the menu links to each part and marks the résumé page', () => {
  render(<Header resume />);
  const nav = within(screen.getByRole('navigation', { name: 'Main' }));
  expect(nav.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual([
    ['Projects', '/#projects', null], ['Experience', '/#experience', null], ['Contact', '#contact', null], ['Résumé', '/resume/', 'page'],
  ]);
});

test('on the home page a pressed part is marked at once, as a location and not a page', async () => {
  const user = userEvent.setup();
  render(<><Header home /><section id="projects" /></>);
  await user.click(screen.getByRole('link', { name: 'Projects' }));
  expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('aria-current')).toBe('location');
  expect(screen.getByRole('link', { name: 'Experience' }).getAttribute('aria-current')).toBeNull();
});

test('dark mode follows the device until it is pressed, and pressing back hands it over again', async () => {
  const user = userEvent.setup();
  render(<Header />);
  const button = screen.getByRole('button', { name: 'Dark mode' }), root = document.documentElement;
  expect(button.getAttribute('aria-pressed')).toBe('false');
  expect(root.dataset.theme).toBeUndefined();
  await user.click(button);
  expect([button.getAttribute('aria-pressed'), root.dataset.theme, localStorage.getItem('theme')]).toEqual(['true', 'dark', 'dark']);
  expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content).toBe('#000000');
  await user.click(button);
  expect([button.getAttribute('aria-pressed'), root.dataset.theme, localStorage.getItem('theme')]).toEqual(['false', undefined, null]);
});

test('a second press while the theme is still changing turns it back, and the first change does not tidy up after it', async () => {
  const ends: (() => void)[] = [];
  document.startViewTransition = ((change: () => void) => { change(); return { ready: Promise.resolve(), finished: new Promise<void>((ok) => ends.push(ok)) }; }) as unknown as typeof document.startViewTransition;
  try {
    render(<Header />);
    const root = document.documentElement, button = screen.getByRole('button', { name: 'Dark mode' });
    await userEvent.click(button);
    expect([root.dataset.theme, root.hasAttribute('data-switching')]).toEqual(['dark', true]);
    /* the browser aims presses at the page while it changes. jsdom has no layout, so the button is at 0, 0 */
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 300, clientY: 0 }));
    expect(root.dataset.theme).toBe('dark');
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 4, clientY: 4 }));
    expect(root.dataset.theme).toBeUndefined();
    ends[0]!();
    await new Promise((ok) => setTimeout(ok));
    expect(root.hasAttribute('data-switching')).toBe(true);
    ends[1]!();
    await new Promise((ok) => setTimeout(ok));
    expect([root.hasAttribute('data-switching'), root.style.length]).toEqual([false, 0]);
  } finally { Reflect.deleteProperty(document, 'startViewTransition'); localStorage.clear(); }
});

test('a saved choice is on the page before anything is drawn', () => {
  localStorage.setItem('theme', 'dark');
  new Function(paintFirst)();
  expect(document.documentElement.dataset.theme).toBe('dark');
  localStorage.setItem('theme', 'nonsense');
  new Function(paintFirst)();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  localStorage.clear();
});

test('copying the email from the keyboard says so', async () => {
  const user = userEvent.setup();
  render(<Footer />);
  screen.getByRole('button', { name: 'Copy email' }).focus();
  await user.keyboard(' ');
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('Email copied');
  expect(await navigator.clipboard.readText()).toBe(person.email);
});

test('G shows the columns, G or Escape hides them', async () => {
  const user = userEvent.setup();
  const { container } = render(<Footer />);
  const on = () => container.querySelector('.lines')!.hasAttribute('data-on');
  await user.keyboard('g'); expect(on()).toBe(true);
  await user.keyboard('g'); expect(on()).toBe(false);
  await user.keyboard('g'); expect(on()).toBe(true);
  await user.keyboard('{Escape}'); expect(on()).toBe(false);
});

test('the résumé switch marks this version and the PDF downloads', async () => {
  render(await Resume({ version: 1 }));
  const nav = within(screen.getByRole('navigation', { name: 'Résumé version' }));
  expect(nav.getByRole('link', { name: 'SDE résumé' }).getAttribute('aria-current')).toBe('page');
  expect(nav.getByRole('link', { name: 'Full-stack résumé' }).getAttribute('aria-current')).toBeNull();
  const pdf = screen.getByRole('link', { name: 'Download PDF' });
  expect(pdf.getAttribute('href')).toBe('/Meet_Mehta_SDE.pdf');
  expect(pdf.hasAttribute('download')).toBe(true);
});

test('both résumés name the food project as the site does, with no space inside a word', async () => {
  render(await Resume({ version: 0 }));
  expect(screen.getAllByRole('heading', { name: 'Food Rescue Network: Food Redistribution Platform', hidden: true })).toHaveLength(2);
});

test('the résumé switch changes the words, the PDF, the address and the title without leaving the page', async () => {
  const user = userEvent.setup(), before = history.length;
  history.replaceState(null, '', '/resume/');
  render(await Resume({ version: 0 }));
  const other = within(screen.getByRole('navigation', { name: 'Résumé version' })).getByRole('link', { name: 'SDE résumé' });
  await user.click(other);
  expect(other.getAttribute('aria-current')).toBe('page');
  expect(screen.getByRole('link', { name: 'Download PDF' }).getAttribute('href')).toBe('/Meet_Mehta_SDE.pdf');
  expect([location.pathname, document.title, history.length]).toEqual(['/resume/sde/', 'SDE résumé: Meet Mehta', before]);
  expect(screen.getAllByRole('heading', { name: 'Summary' })).toHaveLength(1);
});

test('an agent can find every control by name and press it', async () => {
  render(<><Header /><Stage slug="clipsync" label="A picture" text="What it shows" /><SendLine /><Outage /><Footer /></>);
  const seen = agent.snapshot().filter((e) => !e.offPage && e.component !== 'more' && e.component !== 'closed');
  for (const e of seen) expect(e.label, `${e.component} ${e.ref} has no name`).toBeTruthy();
  const labels = seen.map((e) => e.label);
  for (const label of ['Play', 'On laptop 1', 'Send', 'Take the server down', 'Copy email']) expect(labels).toContain(label);
  await act(async () => {
    const result = await agent.act({ steps: [{ ref: 'Play', action: 'press' }] });
    expect(result.ok, result.error?.message).toBe(true);
  });
  expect(await screen.findByRole('button', { name: 'Stop' })).toBeTruthy();
  await waitFor(() => expect(document.querySelector('.stage__live .ss-stage')).toBeTruthy());
  expect(document.querySelector('.stage__live')!.closest('[aria-hidden="true"]')).toBeTruthy();
  await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
  expect(document.querySelector('.stage__live')).toBeNull();
  expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
});
