import type { ReactElement } from 'react';

export type Level = 'brute' | 'better' | 'optimal';

export interface Approach {
  level: Level;
  name: string;
  idea: string;
  code: string;
  tc: string;
  sc: string;
  why: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  statement: string;
  example?: string;
  approaches: Approach[];
  takeaway?: string;
}

export interface Pattern {
  name: string;
  signal: string;
  desc: string;
}

export interface Topic {
  slug: string;
  title: string;
  mono: string;
  hue: number;
  short: string;
  concept: {
    idea: string;
    when: string[];
    patterns: Pattern[];
    template: { title: string; code: string };
    pitfalls: string[];
    java: string[];
  };
  viz: string;
  problems: Problem[];
}

export interface Frame {
  line: number;
  msg: string;
  vars?: Record<string, string | number>;
}

export interface VizResult {
  frames: Frame[];
  ctx?: unknown;
  error?: string;
}

export interface VizDef {
  id: string;
  title: string;
  blurb: string;
  input?: {
    label: string;
    default: string;
    help?: string;
    random?: () => string;
  };
  variants?: { key: string; label: string; code: string }[];
  code?: string;
  /** Language of the code panel. Defaults to Java. */
  lang?: 'Java' | 'Python';
  generate: (input: string, variant: string) => VizResult;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Render: (p: { f: any; ctx: any }) => ReactElement;
}
