import type { ComponentType } from 'react';
import { AurumQms } from './AurumQms';
import { ClipSync } from './ClipSync';
import { FoodRescue } from './FoodRescue';
import { IeltsPrep } from './IeltsPrep';
import { PrepRoom } from './PrepRoom';
import { ResQRoute } from './ResQRoute';
import type { SceneProps } from './scene';
import './scenes.css';

export const scenes: Record<string, ComponentType<SceneProps>> = {
  'food-rescue-network': FoodRescue, clipsync: ClipSync, preproom: PrepRoom, resqroute: ResQRoute, 'ieltsprep-ai': IeltsPrep, 'aurum-qms': AurumQms,
};
