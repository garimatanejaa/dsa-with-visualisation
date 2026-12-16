import type { Approach } from '../../lib/types';

/** One approach in a lesson; `gain` says what it fixes compared with the one before. */
export interface LessonApproach extends Approach {
  gain?: string;
}

export interface DryRunStep {
  /** what happens at this step, in plain words */
  note: string;
  /** a small monospace picture of the state after the step */
  state: string;
}

export interface Lesson {
  /** practice item id, e.g. "cses-1068" */
  id: string;
  /** what the problem asks, in our own words; the original page has the full statement */
  gist: string;
  /** a tiny example in our own words */
  example?: string;
  /** the thought that cracks it */
  intuition: string;
  /** name of the pattern and the clues in a problem that point to it */
  pattern: { name: string; signals: string[] };
  dryRun: { input: string; steps: DryRunStep[] };
  approaches: LessonApproach[];
  edgeCases: string[];
  /** practice ids or DryRun paths ("/t/slug#problem") of problems that use the same idea */
  related: string[];
  /** optional DSA visualiser id that shows the same technique */
  viz?: string;
}
