import { createContext } from 'react';

/* Told when the story has finished, so the button under the picture can say Play again. On its own so that the page
   doesn't download the whole kit to use it. */
export const Ended = createContext<() => void>(() => {});
