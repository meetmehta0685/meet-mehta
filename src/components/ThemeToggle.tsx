'use client';

/* The page is dark until the visitor picks light. A saved choice is applied before first paint by the
   script in layout.tsx. */
function flip() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* storage blocked: the choice lasts for this page */ }
}

export function ThemeToggle() {
  return (
    <button type="button" className="theme" aria-label="Switch between light and dark" onClick={flip}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}
