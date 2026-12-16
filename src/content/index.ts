import type { Topic } from '../lib/types';
import { arrays, binarySearch, slidingWindow, twoPointers } from './a';
import { linkedList, sorting, stacks } from './b';
import { heaps, recursion, trees } from './c';
import { dp, graphs, greedy } from './d';

/** Roadmap order: each topic leans on the ones before it. */
export const TOPICS: Topic[] = [
  arrays,
  twoPointers,
  slidingWindow,
  binarySearch,
  sorting,
  linkedList,
  stacks,
  recursion,
  trees,
  heaps,
  graphs,
  greedy,
  dp,
];

export const TOPIC_BY_SLUG: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.slug, t]));

export const TOTAL_PROBLEMS = TOPICS.reduce((s, t) => s + t.problems.length, 0);

export const problemKey = (t: Topic, id: string) => `${t.slug}/${id}`;
