import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createAgent } from '@ui-sdk/react/agent';
import { expect, test, vi } from 'vitest';
import { Chunks } from '@/components/Chunks';
import { Footer, Header } from '@/components/Chrome';
import { BreakName } from '@/components/Name';
import { Stage } from '@/components/Play';
import { Resume } from '@/components/Resume';
import { person, projects } from '@/data/site';

const agent = createAgent();

test('the menu links to each part and marks the résumé page', () => {
  render(<Header resume />);
  const nav = within(screen.getByRole('navigation', { name: 'Main' }));
  expect(nav.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual([
    ['Projects', '/#projects', null], ['About', '/#about', null], ['Contact', '#contact', null], ['Résumé', '/resume/', 'page'],
  ]);
});

test('on the home page the part being read is a location, not a page', () => {
  render(<><Header home /><section id="projects" /></>);
  expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('aria-current')).toBe('location');
  expect(screen.getByRole('link', { name: 'About' }).getAttribute('aria-current')).toBeNull();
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

test('the name can be taken apart from the keyboard', async () => {
  const user = userEvent.setup(), broken = vi.fn();
  addEventListener('name:break', broken);
  render(<BreakName />);
  await user.tab();
  await user.keyboard('{Enter}');
  expect(broken).toHaveBeenCalledTimes(1);
  removeEventListener('name:break', broken);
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

test('an agent can find every control by name and press it', async () => {
  render(<><Header /><Stage p={projects[0]!} /><Chunks /><Footer /></>);
  const seen = agent.snapshot().filter((e) => !e.offPage && e.component !== 'more' && e.component !== 'closed');
  for (const e of seen) expect(e.label, `${e.component} ${e.ref} has no name`).toBeTruthy();
  const labels = seen.map((e) => e.label);
  for (const label of [projects[0]!.fault.action, 'Drop 30%', 'Copy email']) expect(labels).toContain(label);

  await act(async () => {
    const result = await agent.act({ steps: [{ ref: 'Drop 30%', action: 'press' }, { ref: projects[0]!.fault.action, action: 'press' }] });
    expect(result.ok, result.error?.message).toBe(true);
  });
  expect(screen.getByText('18 chunks never arrived.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Start over' })).toBeTruthy();
});
