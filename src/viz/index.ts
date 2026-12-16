import type { VizDef } from '../lib/types';
import { activityViz, lcsViz, sortViz } from './algos';
import { binaryViz, kadaneViz, trapViz, windowViz } from './arrays';
import { ngeViz, queensViz, reverseViz } from './structures';
import { graphViz, heapViz, traversalViz } from './trees';

export const VIZ: Record<string, VizDef> = Object.fromEntries(
  [kadaneViz, trapViz, windowViz, binaryViz, reverseViz, ngeViz, queensViz, traversalViz, heapViz, graphViz, lcsViz, activityViz, sortViz].map((v) => [v.id, v]),
);
