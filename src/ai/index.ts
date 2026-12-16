import { AI_VIZ } from '../viz/ai';
import type { VizDef } from '../lib/types';
import { LLM } from './llm';
import { ML } from './ml';
import { RL } from './rl';
import type { AiTopic } from './types';

export * from './types';

export const AI_TOPICS: AiTopic[] = [...ML, ...LLM, ...RL];
export const AI_BY_SLUG: Record<string, AiTopic> = Object.fromEntries(AI_TOPICS.map((t) => [t.slug, t]));
export const AI_VIZ_MAP: Record<string, VizDef> = Object.fromEntries(AI_VIZ.map((v) => [v.id, v]));
export const TOTAL_QA = AI_TOPICS.reduce((s, t) => s + t.qa.length, 0);
export const qaKey = (slug: string, i: number) => `ai/${slug}/${i}`;

export const ROLE_PATHS: { id: string; title: string; blurb: string; steps: { slug: string; focus: string }[] }[] = [
  {
    id: 'ai',
    title: 'AI engineer',
    blurb: 'Building products on top of LLMs: retrieval, agents, evaluation and serving within a latency and cost budget.',
    steps: [
      { slug: 'ml-foundations', focus: 'Overfitting, splits and data leakage' },
      { slug: 'transformers', focus: 'Self-attention and the KV cache' },
      { slug: 'llms', focus: 'Decoding settings and serving cost' },
      { slug: 'rag', focus: 'Chunking, hybrid search and reranking' },
      { slug: 'agents', focus: 'Tool design, guardrails and prompt injection' },
      { slug: 'evaluation', focus: 'Eval sets and LLM-as-judge' },
      { slug: 'alignment', focus: 'When to fine-tune, LoRA, RLHF vs DPO' },
    ],
  },
  {
    id: 'rl',
    title: 'RL and robotics engineer',
    blurb: 'Training agents that act: MDPs, value and policy methods, and getting policies to work on real robots.',
    steps: [
      { slug: 'optimisation', focus: 'Adam, stability and exploding gradients' },
      { slug: 'deep-learning', focus: 'Normalisation and multimodal inputs' },
      { slug: 'rl-foundations', focus: 'MDPs, Bellman equations and exploration' },
      { slug: 'value-methods', focus: 'Q-learning, DQN and the deadly triad' },
      { slug: 'policy-methods', focus: 'Policy gradients, GAE, PPO and SAC' },
      { slug: 'robot-learning', focus: 'Sim-to-real, imitation and offline RL' },
      { slug: 'alignment', focus: 'RLHF, where LLMs meet RL' },
    ],
  },
];
