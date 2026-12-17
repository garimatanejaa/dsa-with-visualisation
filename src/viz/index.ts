import type { VizDef } from '../lib/types';
import { activityViz, lcsViz, sortViz } from './algos';
import { binaryViz, kadaneViz, trapViz, windowViz } from './arrays';
import { ngeViz, queensViz, reverseViz } from './structures';
import { graphViz, heapViz, traversalViz } from './trees';
import { hashComplementViz, hashCountViz } from './hash';
import { intervalsViz, knapsackViz, mergeViz, prefixViz, stackViz, subsetsViz, treeHeightViz, twoPointersViz } from './more';

export const VIZ: Record<string, VizDef> = Object.fromEntries(
  [kadaneViz, trapViz, windowViz, binaryViz, reverseViz, ngeViz, queensViz, traversalViz, heapViz, graphViz, lcsViz, activityViz, sortViz, mergeViz, twoPointersViz, knapsackViz, stackViz, treeHeightViz, intervalsViz, prefixViz, subsetsViz, hashComplementViz, hashCountViz].map((v) => [v.id, v]),
);
