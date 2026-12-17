import { AI_VIZ } from '../viz/ai';
import type { VizDef } from '../lib/types';
import { LLM } from './llm';
import { LLM2 } from './llm2';
import { ML } from './ml';
import { ML2 } from './ml2';
import { ML3 } from './ml3';
import { RL } from './rl';
import { RL2 } from './rl2';
import { EXTRA_QA } from './extra';
import { EXTRA_TOPICS_LLM, EXTRA_TOPICS_ML } from './extra2';
import type { AiTopic } from './types';

export * from './types';

const BASE: AiTopic[] = [...ML, ...ML2, ...ML3, ...EXTRA_TOPICS_ML, ...LLM, ...LLM2, ...EXTRA_TOPICS_LLM, ...RL, ...RL2];
export const AI_TOPICS: AiTopic[] = BASE.map((t) => (EXTRA_QA[t.slug] ? { ...t, qa: [...t.qa, ...EXTRA_QA[t.slug]] } : t));
export const AI_BY_SLUG: Record<string, AiTopic> = Object.fromEntries(AI_TOPICS.map((t) => [t.slug, t]));
export const AI_VIZ_MAP: Record<string, VizDef> = Object.fromEntries(AI_VIZ.map((v) => [v.id, v]));
export const TOTAL_QA = AI_TOPICS.reduce((s, t) => s + t.qa.length, 0);
export const qaKey = (slug: string, i: number) => `ai/${slug}/${i}`;

export const ROLE_PATHS: { id: string; title: string; blurb: string; steps: { slug: string; focus: string }[] }[] = [
  {
    id: 'ai',
    title: 'AI engineer',
    blurb: 'Building products on top of LLMs: prompting, retrieval, agents, evaluation and serving within a latency and cost budget.',
    steps: [
      { slug: 'ml-foundations', focus: 'Overfitting, splits and data leakage' },
      { slug: 'transformers', focus: 'Self-attention and the KV cache' },
      { slug: 'llms', focus: 'Decoding settings and why models hallucinate' },
      { slug: 'prompting', focus: 'Prompts as specs, structured output, reasoning' },
      { slug: 'rag', focus: 'Chunking, hybrid search and reranking' },
      { slug: 'agents', focus: 'Tool design, guardrails and prompt injection' },
      { slug: 'evaluation', focus: 'Eval sets and LLM-as-judge' },
      { slug: 'alignment', focus: 'When to fine-tune, LoRA, RLHF vs DPO' },
      { slug: 'llm-inference', focus: 'Quantisation, batching and latency' },
      { slug: 'llm-system-design', focus: 'The design round: assistants, search, rollout' },
      { slug: 'safety-interpretability', focus: 'Jailbreaks, data leaks and guardrails' },
    ],
  },
  {
    id: 'ml',
    title: 'ML engineer',
    blurb: 'Training and shipping models: the maths, classical and deep models, system design and the coding round.',
    steps: [
      { slug: 'math-for-ml', focus: 'Eigenvectors, softmax, KL divergence' },
      { slug: 'probability-stats', focus: 'Bayes, MLE vs MAP, A/B tests' },
      { slug: 'ml-foundations', focus: 'Bias, variance and leakage' },
      { slug: 'classical-ml', focus: 'Trees, boosting, SVMs, clustering' },
      { slug: 'optimisation', focus: 'Adam, warmup and stability' },
      { slug: 'deep-learning', focus: 'Normalisation and activations' },
      { slug: 'vision', focus: 'CNNs, ViTs and detection' },
      { slug: 'ml-system-design', focus: 'Recommendation, ranking and fraud' },
      { slug: 'ml-coding', focus: 'Attention, k-means and training loops from scratch' },
    ],
  },
  {
    id: 'rl',
    title: 'RL and robotics engineer',
    blurb: 'Training agents that act: MDPs, value and policy methods, robotics basics and getting policies to work on real robots.',
    steps: [
      { slug: 'optimisation', focus: 'Adam, stability and exploding gradients' },
      { slug: 'rl-foundations', focus: 'MDPs, Bellman equations and exploration' },
      { slug: 'value-methods', focus: 'Q-learning, DQN and the deadly triad' },
      { slug: 'policy-methods', focus: 'Policy gradients, GAE, PPO, SAC and GRPO' },
      { slug: 'rl-in-practice', focus: 'Reward design and debugging training' },
      { slug: 'model-based-rl', focus: 'MPC, world models and Dreamer' },
      { slug: 'robotics-foundations', focus: 'Kinematics, control and Kalman filters' },
      { slug: '3d-perception', focus: 'Depth, point clouds and sensor fusion' },
      { slug: 'robot-learning', focus: 'Sim-to-real, imitation and offline RL' },
      { slug: 'robot-foundation-models', focus: 'VLAs, action chunking and robot data' },
      { slug: 'generative-models', focus: 'Diffusion and flow matching for actions' },
    ],
  },
];
