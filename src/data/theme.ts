/* Puts the visitor's choice on the page. No choice means the device decides. It also runs as text in the page's head,
   before anything is drawn, so it can only use what is inside it. */
export function paint(choice: string | null) {
  const root = document.documentElement;
  document.getElementById('theme-color')?.remove();
  root.removeAttribute('data-theme');
  if (choice !== 'light' && choice !== 'dark') return;
  root.setAttribute('data-theme', choice);
  /* the browser's own bar takes the first theme-color it finds */
  const meta = document.createElement('meta');
  meta.id = 'theme-color';
  meta.name = 'theme-color';
  meta.content = choice === 'dark' ? '#000000' : '#f3f5f8';
  document.head.prepend(meta);
}

export const paintFirst = `try{(${paint.toString()})(localStorage.getItem('theme'))}catch(e){}`;
