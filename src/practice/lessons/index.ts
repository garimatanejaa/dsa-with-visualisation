import { INTRO_A } from './cses-intro-a';
import { INTRO_B } from './cses-intro-b';
import { SORT_A } from './cses-sort-a';
import { SORT_B } from './cses-sort-b';
import { DP_A } from './cses-dp-a';
import { GRAPH_A } from './cses-graph-a';
import { TREE_A } from './cses-tree-a';
import { CP31_800_A } from './cp31-800a';
import { CP31_800_B } from './cp31-800b';
import { CP31_800_C } from './cp31-800c';
import { CP31_800_D } from './cp31-800d';
import { CP31_900_A } from './cp31-900a';
import { CP31_900_B } from './cp31-900b';
import { CP31_900_C } from './cp31-900c';
import { CP31_900_D } from './cp31-900d';
import { CP31_900_E } from './cp31-900e';
import { CP31_900_F } from './cp31-900f';
import { CP31_1000_A } from './cp31-1000a';
import { CP31_1000_B } from './cp31-1000b';
import { CP31_1000_C } from './cp31-1000c';
import { CP31_1000_D } from './cp31-1000d';
import { CP31_1000_E } from './cp31-1000e';
import type { Lesson } from './types';

export type { Lesson, LessonApproach, DryRunStep } from './types';

export const LESSONS: Lesson[] = [...INTRO_A, ...INTRO_B, ...SORT_A, ...SORT_B, ...DP_A, ...GRAPH_A, ...TREE_A, ...CP31_800_A, ...CP31_800_B, ...CP31_800_C, ...CP31_800_D, ...CP31_900_A, ...CP31_900_B, ...CP31_900_C, ...CP31_900_D, ...CP31_900_E, ...CP31_900_F, ...CP31_1000_A, ...CP31_1000_B, ...CP31_1000_C, ...CP31_1000_D, ...CP31_1000_E];
export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const hasLesson = (id: string) => id in LESSON_BY_ID;
