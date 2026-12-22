import type { ComponentType } from 'react';

/* Each demo is its own download, and only its own page asks for it. */
export const demos: Record<string, () => Promise<{ default: ComponentType }>> = {
  clipsync: () => import('./clipsync'),
  preproom: () => import('./preproom'),
  'food-rescue-network': () => import('./food-rescue-network'),
  'go-reverse-proxy': () => import('./go-reverse-proxy'),
  'ieltsprep-ai': () => import('./ieltsprep-ai'),
  resqroute: () => import('./resqroute'),
  'aurum-qms': () => import('./aurum-qms'),
  'nine-oclock-quiz': () => import('./nine-oclock-quiz'),
};
