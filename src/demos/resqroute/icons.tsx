/* ResQRoute's own mark and arrow, and the pin and map buttons it gets from MapLibre GL. */
export function Logo() {
  return (
    <svg className="rq-logo" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" rx="11" fill="#0B3B78" />
      <path d="M8 29h5.5l3.7-9.1 4.4 5.2 4.4-11" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="29" r="2.7" fill="#ED5B3B" />
      <path d="M28.5 6.8c-3.2 0-5.8 2.6-5.8 5.8 0 4.1 5.8 10.6 5.8 10.6s5.8-6.5 5.8-10.6c0-3.2-2.6-5.8-5.8-5.8Z" fill="#ED5B3B" />
      <circle cx="28.5" cy="12.5" r="2" fill="#fff" />
    </svg>
  );
}

export const Arrow = () => (
  <svg className="rq-arrow" viewBox="0 0 16 16"><path d="M3 8h9M8 4l4 4-4 4" /></svg>
);

export const Pin = ({ className }: { className: string }) => (
  <svg className={`rq-pin ${className}`} viewBox="0 0 27 36">
    <path d="M27 13.5C27 19.07 20.25 27 14.75 34.5c-.73 1-1.77 1-2.5 0C6.75 27 0 19.22 0 13.5 0 6.04 6.04 0 13.5 0S27 6.04 27 13.5Z" fill="currentColor" />
    <circle cx="13.5" cy="13.5" r="5.5" fill="#fff" />
  </svg>
);

export const MapButtons = () => (
  <div className="rq-zoom">
    <svg viewBox="0 0 29 29"><path d="M14.5 8.5c-.75 0-1.5.75-1.5 1.5v3h-3c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h3v3c0 .75.75 1.5 1.5 1.5S16 19.75 16 19v-3h3c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13h-3v-3c0-.75-.75-1.5-1.5-1.5" /></svg>
    <svg viewBox="0 0 29 29"><path d="M10 13c-.75 0-1.5.75-1.5 1.5S9.25 16 10 16h9c.75 0 1.5-.75 1.5-1.5S19.75 13 19 13z" /></svg>
  </div>
);
