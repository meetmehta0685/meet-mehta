'use client';

import { IconMoon, IconSun } from '@tabler/icons-react';
import { Toggle } from '@ui-sdk/react/toggle';
import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { paint } from '@/data/theme';

const device = () => matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (document.documentElement.dataset.theme ?? (device().matches ? 'dark' : 'light')) === 'dark';
const heard = new Set<() => void>();
const tell = () => heard.forEach((f) => f());

/* another tab, or a page kept by Back, may hold an older choice */
function reread() {
  try { paint(localStorage.getItem('theme')); } catch { /* storage is blocked: keep what is on the page */ }
  tell();
}

function subscribe(f: () => void) {
  const mq = device();
  const back = (e: PageTransitionEvent) => { if (e.persisted) reread(); };
  heard.add(f);
  mq.addEventListener('change', f);
  addEventListener('storage', reread);
  addEventListener('pageshow', back);
  return () => { heard.delete(f); mq.removeEventListener('change', f); removeEventListener('storage', reread); removeEventListener('pageshow', back); };
}

const AIM = ['--from-x', '--from-y', '--reach'];

/* the new theme opens from the middle of the button and has to pass the farthest corner */
function aim(root: HTMLElement) {
  const b = document.querySelector('.theme')!.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  /* its edge is soft over the last fifth */
  [x, y, Math.ceil(far / 0.8)].forEach((v, i) => root.style.setProperty(AIM[i]!, `${v}px`));
}

/* while the picture changes, the browser gives every press to the page, so pass on the ones meant for the button */
function pass(e: MouseEvent) {
  if (e.target !== document.documentElement) return;
  const button = document.querySelector<HTMLElement>('.theme')!, b = button.getBoundingClientRect();
  if (Math.abs(e.clientX - b.left - b.width / 2) <= 22 && Math.abs(e.clientY - b.top - b.height / 2) <= 22) button.click();
}

let latest = 0;

function choose(dark: boolean) {
  /* choosing what the device already uses hands the decision back to the device */
  const choice = dark === device().matches ? null : dark ? 'dark' : 'light';
  try { if (choice) localStorage.setItem('theme', choice); else localStorage.removeItem('theme'); } catch { /* lasts for this page */ }
  const root = document.documentElement;
  const change = () => { paint(choice); flushSync(tell); };
  /* pressed again before the end, the first change stops and must not tidy up after the second */
  const mine = ++latest;
  const done = () => {
    if (mine !== latest) return;
    root.removeAttribute('data-switching');
    removeEventListener('click', pass);
    AIM.forEach((name) => root.style.removeProperty(name));
  };
  /* the page changes as one picture, not part by part */
  root.setAttribute('data-switching', '');
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    aim(root);
    addEventListener('click', pass);
    const t = document.startViewTransition(change);
    t.ready.catch(() => {});
    t.finished.then(done, done);
  } else {
    change();
    requestAnimationFrame(() => requestAnimationFrame(done));
  }
}

/* The site follows the device until this is pressed. Which icon shows is decided in CSS, so it is right before scripts run. */
export function Theme() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  return (
    <Toggle className="theme" aria-label="Dark mode" pressed={dark} onPressedChange={choose}>
      <IconMoon stroke={1.75} aria-hidden="true" />
      <IconSun stroke={1.75} aria-hidden="true" />
    </Toggle>
  );
}
