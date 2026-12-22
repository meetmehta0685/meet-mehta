import type { ComponentType, CSSProperties } from 'react';
import { AurumQms } from './AurumQms';
import { ClipSync } from './ClipSync';
import { FoodRescue } from './FoodRescue';
import { IeltsPrep } from './IeltsPrep';
import { PrepRoom } from './PrepRoom';
import { ResQRoute } from './ResQRoute';
import { ReverseProxy } from './ReverseProxy';
import './pictures.css';

const pictures: Record<string, ComponentType<{ lazy?: boolean }>> = {
  clipsync: ClipSync, preproom: PrepRoom, 'food-rescue-network': FoodRescue, 'go-reverse-proxy': ReverseProxy, 'ieltsprep-ai': IeltsPrep, resqroute: ResQRoute, 'aurum-qms': AurumQms,
};

/* One working part of the project, enlarged. The markup is the finished picture. `data-play` makes the part that
   explains it arrive once. With `named`, the browser carries the picture from one page to the next. */
export function Picture({ slug, named, lazy }: { slug: string; named?: boolean; lazy?: boolean }) {
  const Part = pictures[slug]!;
  return <span className="pic" data-tile={slug} aria-hidden="true" style={named ? { viewTransitionName: `tile-${slug}` } as CSSProperties : undefined}><Part lazy={lazy} /></span>;
}
