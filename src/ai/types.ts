export type Track = 'ml' | 'llm' | 'rl';

export interface QA {
  q: string;
  a: string;
  /** core = asked almost everywhere, deep = follow-up depth, design = open-ended system question */
  kind?: 'core' | 'deep' | 'design';
}

export interface Idea {
  h: string;
  body: string;
  points?: string[];
}

export interface Formula {
  name: string;
  expr: string;
  note?: string;
}

export interface AiTopic {
  slug: string;
  title: string;
  mono: string;
  hue: number;
  track: Track;
  short: string;
  /** Why interviewers ask about it. */
  why: string;
  ideas: Idea[];
  formulas?: Formula[];
  viz?: string;
  pitfalls: string[];
  qa: QA[];
  reading: { label: string; url: string }[];
}

export const TRACKS: Record<Track, { label: string; blurb: string }> = {
  ml: { label: 'ML foundations', blurb: 'The basics every ML, AI and RL interview starts from.' },
  llm: { label: 'LLMs and AI engineering', blurb: 'Transformers, LLM training, RAG, agents and how they are served.' },
  rl: { label: 'Reinforcement learning and robotics', blurb: 'From MDPs to PPO, and how RL meets real robots.' },
};
