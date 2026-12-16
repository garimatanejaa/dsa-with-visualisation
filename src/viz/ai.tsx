import { marked } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

/* Small helpers shared by the AI visualisers. */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nums(input: string, n: number): number[] | null {
  const parts = input
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
  if (parts.length !== n || parts.some((v) => !Number.isFinite(v))) return null;
  return parts;
}

const r2 = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(2));
const r3 = (v: number) => v.toFixed(3);

function softmax(z: number[]) {
  const m = Math.max(...z.filter((v) => Number.isFinite(v)));
  const e = z.map((v) => (Number.isFinite(v) ? Math.exp(v - m) : 0));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

/* ================= Gradient descent ================= */

const gdPlain = marked(`
def gradient_descent(lr, steps=60):
    x, y = -4.5, 1.8                      #@init
    for t in range(steps):                #@loop
        gx, gy = x, 10 * y                #@grad
        x, y = x - lr * gx, y - lr * gy   #@step
        if loss(x, y) < 1e-3:             #@check
            break
    return x, y                           #@ret

# loss(x, y) = 0.5 * (x**2 + 10 * y**2)
`);

const gdMomentum = marked(`
def momentum(lr, beta=0.5, steps=60):
    x, y = -4.5, 1.8                      #@init
    vx = vy = 0.0
    for t in range(steps):                #@loop
        gx, gy = x, 10 * y                #@grad
        vx = beta * vx + gx               #@vel
        vy = beta * vy + gy
        x, y = x - lr * vx, y - lr * vy   #@step
        if loss(x, y) < 1e-3:             #@check
            break
    return x, y                           #@ret
`);

const gdAdam = marked(`
def adam(lr, b1=0.9, b2=0.999, eps=1e-8, steps=60):
    x, y = -4.5, 1.8                      #@init
    m = v = [0.0, 0.0]
    for t in range(1, steps + 1):         #@loop
        g = [x, 10 * y]                   #@grad
        m = [b1 * mi + (1 - b1) * gi for mi, gi in zip(m, g)]       #@vel
        v = [b2 * vi + (1 - b2) * gi * gi for vi, gi in zip(v, g)]
        mh = [mi / (1 - b1 ** t) for mi in m]
        vh = [vi / (1 - b2 ** t) for vi in v]
        x -= lr * mh[0] / (vh[0] ** 0.5 + eps)                       #@step
        y -= lr * mh[1] / (vh[1] ** 0.5 + eps)
        if loss(x, y) < 1e-3:             #@check
            break
    return x, y                           #@ret
`);

interface GF extends Frame {
  path: [number, number][];
  diverged: boolean;
}

const gdLoss = (x: number, y: number) => 0.5 * (x * x + 10 * y * y);

export const gdViz: VizDef = {
  id: 'gd',
  title: 'Gradient descent on a stretched bowl',
  blurb:
    'The loss is steep in y and shallow in x. Plain gradient descent zig-zags across the valley, momentum builds speed along it, and Adam scales each direction by its own gradient size.',
  lang: 'Python',
  input: {
    label: 'Learning rate',
    default: '0.15',
    help: 'Plain: try 0.05 (slow), 0.15 (zig-zag) and 0.21 (blows up, since 2 ÷ 10 = 0.2 is the limit for the steep direction). Momentum uses β = 0.5 here; 0.9 is common with smaller steps. Adam: try 0.2.',
    random: () => String([0.03, 0.05, 0.1, 0.15, 0.18, 0.21][Math.floor(Math.random() * 6)]),
  },
  variants: [
    { key: 'gd', label: 'Plain', code: gdPlain.code },
    { key: 'momentum', label: 'Momentum', code: gdMomentum.code },
    { key: 'adam', label: 'Adam', code: gdAdam.code },
  ],
  generate(input, variant) {
    const p = nums(input, 1);
    if (!p) return { frames: [], error: 'Enter one learning rate, for example 0.15.' };
    const lr = p[0];
    if (!(lr > 0 && lr <= 1)) return { frames: [], error: 'Use a learning rate between 0.001 and 1.' };
    const L = variant === 'momentum' ? gdMomentum.L : variant === 'adam' ? gdAdam.L : gdPlain.L;
    const frames: GF[] = [];
    let x = -4.5;
    let y = 1.8;
    let vx = 0;
    let vy = 0;
    const m = [0, 0];
    const v = [0, 0];
    const path: [number, number][] = [[x, y]];
    const push = (line: number, msg: string, extra: Record<string, string | number> = {}) =>
      frames.push({ line, msg, path: path.slice(), diverged: false, vars: { x: r2(x), y: r2(y), loss: r3(gdLoss(x, y)), ...extra } });
    push(L.init, `Start at (${x}, ${y}). The loss here is ${r3(gdLoss(x, y))}.`);
    for (let t = 1; t <= 60; t++) {
      const gx = x;
      const gy = 10 * y;
      push(L.grad, `Step ${t}: the gradient is (${r2(gx)}, ${r2(gy)}). The y part is much bigger because the bowl is 10 times steeper in y.`, { t });
      if (variant === 'momentum') {
        vx = 0.5 * vx + gx;
        vy = 0.5 * vy + gy;
        push(L.vel, `Velocity keeps half of its old value and adds the new gradient: (${r2(vx)}, ${r2(vy)}). The y swings cancel out while the x pushes add up.`, { t, vx: r2(vx), vy: r2(vy) });
        x -= lr * vx;
        y -= lr * vy;
      } else if (variant === 'adam') {
        const g = [gx, gy];
        for (let k = 0; k < 2; k++) {
          m[k] = 0.9 * m[k] + 0.1 * g[k];
          v[k] = 0.999 * v[k] + 0.001 * g[k] * g[k];
        }
        const mh = m.map((mi) => mi / (1 - 0.9 ** t));
        const vh = v.map((vi) => vi / (1 - 0.999 ** t));
        push(L.vel, `Adam keeps a running mean of the gradient and of its square, then divides one by the root of the other. Each direction moves about lr per step, steep or not.`, {
          t,
          'm̂x': r2(mh[0]),
          'm̂y': r2(mh[1]),
        });
        x -= (lr * mh[0]) / (Math.sqrt(vh[0]) + 1e-8);
        y -= (lr * mh[1]) / (Math.sqrt(vh[1]) + 1e-8);
      } else {
        x -= lr * gx;
        y -= lr * gy;
      }
      path.push([x, y]);
      const big = gdLoss(x, y) > 200;
      if (big) {
        frames.push({ line: L.step, msg: `The step overshot so far that the loss exploded to ${gdLoss(x, y).toExponential(1)}. This learning rate is too big for the steep direction.`, path: path.slice(), diverged: true, vars: { t } });
        return { frames };
      }
      push(L.step, `Move against the gradient to (${r2(x)}, ${r2(y)}). Loss is now ${r3(gdLoss(x, y))}.`, { t });
      if (gdLoss(x, y) < 1e-3) {
        push(L.check, `Loss is below 0.001 after ${t} steps, so stop.`, { t });
        push(L.ret, `Reached the minimum at (0, 0) in ${t} steps.`);
        return { frames };
      }
    }
    push(
      L.ret,
      variant === 'adam'
        ? `Out of steps with loss ${r3(gdLoss(x, y))}. Adam got near the minimum quickly but keeps jittering around it, because each step stays about lr long. A learning-rate schedule that decays over time fixes this in practice.`
        : `Out of steps. Loss ended at ${r3(gdLoss(x, y))}. A better learning rate or optimiser would get closer.`,
    );
    return { frames };
  },
  Render({ f }: { f: GF }) {
    const W = 380;
    const H = 230;
    const sx = (x: number) => ((x + 5) / 10) * W;
    const sy = (y: number) => H - ((y + 2.5) / 5) * H;
    const levels = [0.5, 2, 4.5, 8, 12.5];
    const clip = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
    const pts = f.path.map(([x, y]) => `${clip(sx(x), -20, W + 20)},${clip(sy(y), -20, H + 20)}`).join(' ');
    const last = f.path[f.path.length - 1];
    return (
      <div className="ai-viz">
        <svg viewBox={`0 0 ${W} ${H}`} className="ai-svg" role="img" aria-label="Loss contours and descent path">
          <rect x="0" y="0" width={W} height={H} className="ai-plot-bg" />
          {levels.map((c) => (
            <ellipse key={c} cx={sx(0)} cy={sy(0)} rx={(Math.sqrt(2 * c) / 10) * W} ry={(Math.sqrt((2 * c) / 10) / 5) * H} className="ai-contour" />
          ))}
          <line x1={0} y1={sy(0)} x2={W} y2={sy(0)} className="ai-axis" />
          <line x1={sx(0)} y1={0} x2={sx(0)} y2={H} className="ai-axis" />
          <circle cx={sx(0)} cy={sy(0)} r={4} className="ai-target" />
          <polyline points={pts} className={`ai-path ${f.diverged ? 'bad' : ''}`} />
          {f.path.map(([x, y], i) =>
            Math.abs(x) < 6 && Math.abs(y) < 3 ? <circle key={i} cx={sx(x)} cy={sy(y)} r={2.2} className="ai-dot" /> : null,
          )}
          {Math.abs(last[0]) < 6 && Math.abs(last[1]) < 3 && <circle cx={sx(last[0])} cy={sy(last[1])} r={6} className="ai-now" />}
          <text x={W - 6} y={sy(0) - 6} textAnchor="end" className="ai-lab">
            x
          </text>
          <text x={sx(0) + 6} y={12} className="ai-lab">
            y
          </text>
        </svg>
        <div className="legend">
          <span className="lg t-cmp">contour lines of equal loss</span>
          <span className="lg t-cur">current point</span>
          <span className="lg t-ok">minimum</span>
        </div>
      </div>
    );
  },
};

/* ================= Attention ================= */

const attCode = marked(`
def attention(Q, K, V, causal):
    n, d = Q.shape                           #@d
    for i in range(n):                       #@row
        for j in range(n):
            if causal and j > i:             #@mask
                S[i, j] = -inf
            else:
                S[i, j] = Q[i] @ K[j] / d ** 0.5  #@score
        A[i] = softmax(S[i])                 #@softmax
        out[i] = A[i] @ V                    #@mix
    return out                               #@ret
`);

interface AF extends Frame {
  words: string[];
  S: (number | null)[][];
  A: (number[] | null)[];
  i: number;
  j: number;
  out: number[] | null;
}

function embed(word: string, seed: number, d = 4): number[] {
  const out: number[] = [];
  for (let k = 0; k < d; k++) {
    let h = 2166136261 ^ (seed * 7919 + k * 104729);
    for (const ch of word.toLowerCase()) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    out.push((((h >>> 0) % 4001) / 1000 - 2) * 1);
  }
  return out;
}

export const attentionViz: VizDef = {
  id: 'attention',
  title: 'Scaled dot-product attention',
  blurb:
    'Each word asks a question (its query) and every word offers a key. Query times key, divided by √d, gives a score. Softmax turns a row of scores into weights, and the output is that weighted mix of the value vectors.',
  lang: 'Python',
  input: {
    label: 'Sentence (2 to 7 words)',
    default: 'the robot grabs the red cup',
    help: 'The vectors are toy numbers made from each word’s letters, so the weights mean nothing linguistically. The arithmetic is exactly what a real attention head does.',
    random: () =>
      ['the cat sat on the mat', 'robots learn from rewards', 'attention is all you need', 'pick the blue block', 'agents call tools to act'][Math.floor(Math.random() * 5)],
  },
  variants: [
    { key: 'full', label: 'Encoder (sees all)', code: attCode.code },
    { key: 'causal', label: 'Decoder (causal mask)', code: attCode.code },
  ],
  generate(input, variant) {
    const words = input
      .trim()
      .split(/\s+/)
      .filter((w) => /^[\p{L}\p{N}'-]+$/u.test(w));
    if (words.length < 2 || words.length > 7 || words.length !== input.trim().split(/\s+/).length)
      return { frames: [], error: 'Enter 2 to 7 plain words separated by spaces.' };
    const causal = variant === 'causal';
    const L = attCode.L;
    const n = words.length;
    const Q = words.map((w) => embed(w, 1));
    const K = words.map((w) => embed(w, 2));
    const V = words.map((w) => embed(w, 3));
    const S: (number | null)[][] = words.map(() => words.map(() => null));
    const A: (number[] | null)[] = words.map(() => null);
    const frames: AF[] = [];
    const snap = (line: number, msg: string, i: number, j: number, out: number[] | null = null, vars: Record<string, string | number> = {}) =>
      frames.push({ line, msg, words, S: S.map((r) => r.slice()), A: A.map((r) => (r ? r.slice() : null)), i, j, out, vars });
    snap(L.d, `${n} tokens, each with query, key and value vectors of size d = 4. Scores get divided by √4 = 2 so they don't grow with d.`, -1, -1);
    for (let i = 0; i < n; i++) {
      snap(L.row, `Row ${i}: “${words[i]}” is the query. It will score every ${causal ? 'earlier ' : ''}word.`, i, -1);
      for (let j = 0; j < n; j++) {
        if (causal && j > i) {
          S[i][j] = -Infinity;
          snap(L.mask, `“${words[j]}” comes later, so the causal mask sets its score to −∞. A decoder can't peek at the future.`, i, j);
        } else {
          const dot = Q[i].reduce((s, q, k) => s + q * K[j][k], 0) / 2;
          S[i][j] = dot;
          snap(L.score, `q(“${words[i]}”) · k(“${words[j]}”) / 2 = ${r2(dot)}.`, i, j, null, { score: r2(dot) });
        }
      }
      const w = softmax(S[i].map((v) => v ?? 0));
      A[i] = w;
      const top = w.indexOf(Math.max(...w));
      snap(L.softmax, `Softmax turns row ${i} into weights that add to 1. “${words[i]}” pays most attention to “${words[top]}” (${(w[top] * 100).toFixed(0)}%).`, i, -1);
      const out = V[0].map((_, k) => w.reduce((s, a, jj) => s + a * V[jj][k], 0));
      snap(L.mix, `The new vector for “${words[i]}” is the weighted mix of value vectors: [${out.map(r2).join(', ')}].`, i, -1, out);
    }
    snap(L.ret, `Every token now carries information from the tokens it attended to. Stack many heads and layers and you have a transformer.`, -1, -1);
    return { frames };
  },
  Render({ f }: { f: AF }) {
    const n = f.words.length;
    return (
      <div className="ai-viz">
        <div className="att-grid" style={{ ['--n' as string]: n }}>
          <div className="att-corner">query ↓ key →</div>
          {f.words.map((w, j) => (
            <div key={`c${j}`} className={`att-col ${f.j === j ? 'on' : ''}`}>
              {w}
            </div>
          ))}
          {f.words.map((w, i) => (
            <div key={`r${i}`} className="att-rowwrap">
              <div className={`att-rowlab ${f.i === i ? 'on' : ''}`}>{w}</div>
              {f.words.map((_, j) => {
                const s = f.S[i][j];
                const a = f.A[i]?.[j];
                const masked = s === -Infinity;
                const cur = f.i === i && f.j === j;
                const style = a !== undefined ? { ['--w' as string]: a } : undefined;
                return (
                  <div key={j} className={`att-cell ${a !== undefined ? 'w' : ''} ${masked ? 'mask' : ''} ${cur ? 'cur' : ''} ${f.i === i ? 'row' : ''}`} style={style}>
                    {masked ? '−∞' : a !== undefined ? `${(a * 100).toFixed(0)}%` : s === null ? '' : r2(s)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {f.out && <div className="att-out">output for “{f.words[f.i]}” = [{f.out.map(r2).join(', ')}]</div>}
        <div className="legend">
          <span className="lg t-cur">score being computed</span>
          <span className="lg t-cmp">darker = more attention after softmax</span>
        </div>
      </div>
    );
  },
};

/* ================= Sampling: temperature and top-p ================= */

const sampCode = marked(`
def sample(logits, temperature, top_p):
    z = logits / temperature                 #@temp
    probs = softmax(z)                       #@softmax
    order = argsort(probs)[::-1]             #@sort
    keep, total = [], 0.0
    for i in order:                          #@loop
        keep.append(i)
        total += probs[i]                    #@keep
        if total >= top_p:                   #@cut
            break
    p = probs[keep] / probs[keep].sum()      #@renorm
    return random.choice(keep, p=p)          #@pick
`);

const TOKENS = ['box', 'cup', 'ball', 'apple', 'red', 'tool', 'sky', 'quickly'];
const LOGITS = [3.1, 2.6, 2.2, 1.6, 1.2, 0.9, -0.5, -1.2];

interface SF extends Frame {
  probs: number[] | null;
  keep: number[];
  cut: boolean;
  final: number[] | null;
  pick: number;
  scaled: number[] | null;
}

export const samplingViz: VizDef = {
  id: 'sampling',
  title: 'Choosing the next token: temperature and top-p',
  blurb:
    'The model gives a score (logit) for every token after “The robot picked up the …”. Temperature sharpens or flattens the distribution, then top-p keeps the smallest set of tokens whose probability adds up to p.',
  lang: 'Python',
  input: {
    label: 'Temperature, top-p',
    default: '0.8, 0.9',
    help: 'Try 0.2, 0.9 (almost greedy) and 1.5, 0.95 (adventurous). The random draw is seeded so a run repeats.',
    random: () => `${[0.3, 0.7, 1, 1.3, 1.8][Math.floor(Math.random() * 5)]}, ${[0.5, 0.8, 0.9, 0.95, 1][Math.floor(Math.random() * 5)]}`,
  },
  code: sampCode.code,
  generate(input) {
    const p = nums(input, 2);
    if (!p) return { frames: [], error: 'Enter a temperature and a top-p, for example 0.8, 0.9.' };
    const [T, topP] = p;
    if (!(T >= 0.05 && T <= 5)) return { frames: [], error: 'Keep the temperature between 0.05 and 5.' };
    if (!(topP > 0 && topP <= 1)) return { frames: [], error: 'Top-p must be above 0 and at most 1.' };
    const L = sampCode.L;
    const frames: SF[] = [];
    const base = { probs: null, keep: [] as number[], cut: false, final: null, pick: -1, scaled: null };
    frames.push({ ...base, line: L.temp, msg: `Divide every logit by T = ${T}. ${T < 1 ? 'T below 1 stretches the gaps, so the top token gets even more likely.' : T > 1 ? 'T above 1 shrinks the gaps, so unlikely tokens get a real chance.' : 'T = 1 leaves the logits as they are.'}`, scaled: LOGITS.map((l) => l / T) });
    const probs = softmax(LOGITS.map((l) => l / T));
    frames.push({ ...base, line: L.softmax, msg: `Softmax turns the scaled logits into probabilities. “${TOKENS[0]}” has ${(probs[0] * 100).toFixed(1)}%.`, probs, scaled: LOGITS.map((l) => l / T) });
    frames.push({ ...base, line: L.sort, msg: 'Sort tokens from most to least likely. They already are in this example.', probs });
    const keep: number[] = [];
    let total = 0;
    for (let i = 0; i < TOKENS.length; i++) {
      keep.push(i);
      total += probs[i];
      frames.push({ ...base, line: L.keep, msg: `Keep “${TOKENS[i]}”. Running total ${(total * 100).toFixed(1)}%.`, probs, keep: keep.slice(), vars: { total: r3(total), top_p: topP } });
      if (total >= topP - 1e-12) {
        frames.push({ ...base, line: L.cut, msg: `The total reached ${topP}, so stop. ${TOKENS.length - keep.length} unlikely token${TOKENS.length - keep.length === 1 ? ' is' : 's are'} cut off.`, probs, keep: keep.slice(), cut: true, vars: { kept: keep.length } });
        break;
      }
    }
    const ks = keep.reduce((s, i) => s + probs[i], 0);
    const final = probs.map((pr, i) => (keep.includes(i) ? pr / ks : 0));
    frames.push({ ...base, line: L.renorm, msg: 'Rescale the kept probabilities so they add to 1 again.', probs, keep, cut: true, final });
    const u = rng(Math.round(T * 1000 + topP * 77))();
    let acc = 0;
    let pick = keep[keep.length - 1];
    for (const i of keep) {
      acc += final[i];
      if (u < acc) {
        pick = i;
        break;
      }
    }
    frames.push({ ...base, line: L.pick, msg: `Draw a random number (${u.toFixed(2)}) and land on “${TOKENS[pick]}”. Run again with other settings to see how the choice set changes.`, probs, keep, cut: true, final, pick });
    return { frames };
  },
  Render({ f }: { f: SF }) {
    const show = f.final ?? f.probs;
    const maxL = Math.max(...LOGITS.map(Math.abs));
    return (
      <div className="ai-viz">
        <div className="tok-bars">
          {TOKENS.map((t, i) => {
            const kept = f.keep.includes(i);
            const cut = f.cut && !kept;
            const val = show ? show[i] : null;
            const logit = f.scaled ? f.scaled[i] : LOGITS[i];
            return (
              <div key={t} className={`tok-row ${kept ? 'kept' : ''} ${cut ? 'cut' : ''} ${f.pick === i ? 'pick' : ''}`}>
                <span className="tok-name">{t}</span>
                <span className="tok-track">
                  {val === null ? (
                    <span className="tok-logit" style={{ width: `${Math.min(100, (Math.abs(logit) / (maxL * (f.scaled ? Math.max(1, Math.max(...f.scaled.map(Math.abs)) / maxL) : 1))) * 100)}%` }} />
                  ) : (
                    <span className="tok-fill" style={{ width: `${val * 100}%` }} />
                  )}
                </span>
                <span className="tok-val">{val === null ? `logit ${r2(logit)}` : `${(val * 100).toFixed(1)}%`}</span>
              </div>
            );
          })}
        </div>
        <div className="legend">
          <span className="lg t-ok">kept by top-p</span>
          <span className="lg t-bad">cut</span>
          <span className="lg t-cur">sampled token</span>
        </div>
      </div>
    );
  },
};

/* ================= Gridworld: value iteration and Q-learning ================= */

const ROWS = 4;
const COLS = 5;
const WALL = '1,1';
const GOAL = '0,4';
const PIT = '1,4';
const START: [number, number] = [3, 0];
const STEP_R = -0.04;
const ACTS: [number, number, string][] = [
  [-1, 0, '↑'],
  [0, 1, '→'],
  [1, 0, '↓'],
  [0, -1, '←'],
];
const key = (r: number, c: number) => `${r},${c}`;
const isTerm = (k: string) => k === GOAL || k === PIT;

function move(r: number, c: number, a: number): [number, number, number] {
  let nr = r + ACTS[a][0];
  let nc = c + ACTS[a][1];
  if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || key(nr, nc) === WALL) {
    nr = r;
    nc = c;
  }
  const k = key(nr, nc);
  const rew = k === GOAL ? 1 : k === PIT ? -1 : STEP_R;
  return [nr, nc, rew];
}

const STATES: [number, number][] = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (key(r, c) !== WALL && !isTerm(key(r, c))) STATES.push([r, c]);

const viCode = marked(`
def value_iteration(gamma, theta=1e-3):
    V = {s: 0.0 for s in states}             #@init
    while True:                              #@sweep
        delta = 0.0
        for s in states:                     #@state
            best = max(reward(s, a) + gamma * V[next(s, a)]
                       for a in actions)     #@backup
            delta = max(delta, abs(best - V[s]))
            V[s] = best
        if delta < theta:                    #@conv
            break
    return greedy_policy(V)                  #@ret
`);

const qCode = marked(`
def q_learning(gamma, alpha=0.5, eps=0.2, episodes=60):
    Q = defaultdict(float)                   #@init
    for ep in range(episodes):               #@episode
        s = start
        while not terminal(s):               #@loop
            if random() < eps:               #@act
                a = random_action()
            else:
                a = argmax(Q[s, b] for b in actions)
            s2, r = step(s, a)               #@step
            target = r + gamma * max(Q[s2, b] for b in actions)  #@target
            Q[s, a] += alpha * (target - Q[s, a])                #@update
            s = s2
    return greedy_policy(Q)                  #@ret
`);

interface WF extends Frame {
  V: Record<string, number>;
  pol: Record<string, number>;
  focus: string;
  agent: string;
  trail: string[];
}

function greedyFromV(V: Record<string, number>, gamma: number) {
  const pol: Record<string, number> = {};
  for (const [r, c] of STATES) {
    let best = -Infinity;
    let ba = 0;
    ACTS.forEach((_, a) => {
      const [nr, nc, rew] = move(r, c, a);
      const k = key(nr, nc);
      const val = rew + (isTerm(k) ? 0 : gamma * (V[k] ?? 0));
      if (val > best + 1e-12) {
        best = val;
        ba = a;
      }
    });
    pol[key(r, c)] = ba;
  }
  return pol;
}

export const gridworldViz: VizDef = {
  id: 'gridworld',
  title: 'Gridworld: value iteration and Q-learning',
  blurb:
    'Reach the +1 square, avoid the −1 square, and pay 0.04 for every step. Value iteration knows the rules and sweeps the Bellman update over every state. Q-learning doesn’t know the rules and learns from its own trial and error.',
  lang: 'Python',
  input: {
    label: 'Discount γ',
    default: '0.9',
    help: 'γ near 1 values the far-off goal almost as much as a near one. Try 0.5 to see the agent become short-sighted.',
    random: () => String([0.5, 0.7, 0.8, 0.9, 0.95, 0.99][Math.floor(Math.random() * 6)]),
  },
  variants: [
    { key: 'vi', label: 'Value iteration', code: viCode.code },
    { key: 'q', label: 'Q-learning', code: qCode.code },
  ],
  generate(input, variant) {
    const p = nums(input, 1);
    if (!p) return { frames: [], error: 'Enter one discount, for example 0.9.' };
    const gamma = p[0];
    if (!(gamma >= 0.5 && gamma <= 0.99)) return { frames: [], error: 'Use a discount between 0.5 and 0.99.' };
    const frames: WF[] = [];
    const startK = key(...START);
    if (variant !== 'q') {
      const L = viCode.L;
      const V: Record<string, number> = {};
      for (const [r, c] of STATES) V[key(r, c)] = 0;
      const snap = (line: number, msg: string, focus = '', pol: Record<string, number> = {}, vars: Record<string, string | number> = {}) =>
        frames.push({ line, msg, V: { ...V }, pol, focus, agent: '', trail: [], vars });
      snap(L.init, 'Every state starts with value 0. The two coloured squares end the episode.');
      for (let sweep = 1; sweep <= 80; sweep++) {
        let delta = 0;
        if (sweep === 1) snap(L.sweep, 'Sweep 1: visit every state once and apply the Bellman update.', '', {}, { sweep });
        for (const [r, c] of STATES) {
          const k = key(r, c);
          let best = -Infinity;
          let ba = 0;
          ACTS.forEach((_, a) => {
            const [nr, nc, rew] = move(r, c, a);
            const nk = key(nr, nc);
            const val = rew + (isTerm(nk) ? 0 : gamma * V[nk]);
            if (val > best) {
              best = val;
              ba = a;
            }
          });
          delta = Math.max(delta, Math.abs(best - V[k]));
          V[k] = best;
          if (sweep === 1)
            snap(L.backup, `State (${r}, ${c}): the best move is ${ACTS[ba][2]}, worth reward + γ·V(next) = ${r2(best)}.`, k, {}, { sweep, 'V(s)': r2(best) });
        }
        if (sweep > 1) snap(L.backup, `Sweep ${sweep}: the goal's value spreads one more step outwards. Biggest change ${r3(delta)}.`, '', {}, { sweep, delta: r3(delta) });
        if (delta < 1e-3) {
          snap(L.conv, `No value changed by more than 0.001, so the values have converged after ${sweep} sweeps.`, '', {}, { sweep });
          break;
        }
      }
      snap(L.ret, 'Read the policy off the values: in each state take the move with the best reward + γ·V(next). Follow the arrows from the start.', '', greedyFromV(V, gamma));
      return { frames };
    }
    const L = qCode.L;
    const Q: Record<string, number[]> = {};
    for (const [r, c] of STATES) Q[key(r, c)] = [0, 0, 0, 0];
    const rand = rng(Math.round(gamma * 1000));
    const vOf = () => Object.fromEntries(Object.entries(Q).map(([k, q]) => [k, Math.max(...q)]));
    const polOf = () => Object.fromEntries(Object.entries(Q).map(([k, q]) => [k, q.indexOf(Math.max(...q))]));
    const snap = (line: number, msg: string, agent: string, trail: string[], focus = '', vars: Record<string, string | number> = {}, pol: Record<string, number> = {}) =>
      frames.push({ line, msg, V: vOf(), pol, focus, agent, trail, vars });
    snap(L.init, 'All Q-values start at 0. The agent knows nothing about walls, rewards or where the goal is.', startK, []);
    const EPISODES = 60;
    let lastReturn = 0;
    for (let ep = 1; ep <= EPISODES; ep++) {
      let [r, c] = START;
      const trail = [key(r, c)];
      let ret = 0;
      let steps = 0;
      const detail = ep === 1 || ep === 2;
      if (detail) snap(L.episode, `Episode ${ep} starts at the bottom-left.`, key(r, c), trail.slice(), '', { episode: ep });
      while (!isTerm(key(r, c)) && steps < 120) {
        const k = key(r, c);
        const explore = rand() < 0.2;
        const q = Q[k];
        const mx = Math.max(...q);
        const ties = q.map((v, a) => (v === mx ? a : -1)).filter((a) => a >= 0);
        const a = explore ? Math.floor(rand() * 4) : ties[Math.floor(rand() * ties.length)];
        const [nr, nc, rew] = move(r, c, a);
        const nk = key(nr, nc);
        const target = rew + (isTerm(nk) ? 0 : gamma * Math.max(...Q[nk]));
        const old = q[a];
        q[a] += 0.5 * (target - q[a]);
        ret += rew;
        steps++;
        trail.push(nk);
        if (detail && steps <= 14)
          snap(
            L.update,
            `${explore ? 'Explore: random move' : 'Exploit: best known move'} ${ACTS[a][2]}, reward ${rew}. Target ${r2(target)}, so Q(s, ${ACTS[a][2]}) goes ${r2(old)} → ${r2(q[a])}.`,
            nk,
            trail.slice(),
            k,
            { episode: ep, step: steps },
          );
        [r, c] = [nr, nc];
      }
      lastReturn = ret;
      const end = key(r, c) === GOAL ? 'reached the goal' : key(r, c) === PIT ? 'fell in the pit' : 'ran out of steps';
      if (detail || ep % 5 === 0 || ep === EPISODES)
        snap(L.loop, `Episode ${ep} ${end} after ${steps} steps, total reward ${r2(ret)}. ${ep <= 2 ? 'Early episodes wander, since most Q-values are still 0.' : 'Paths get shorter as good Q-values spread back from the goal.'}`, key(r, c), trail.slice(), '', { episode: ep, steps, return: r2(ret) }, polOf());
    }
    snap(L.ret, `After ${EPISODES} episodes, the greedy policy follows the arrows. Last episode's total reward was ${r2(lastReturn)}. More episodes, or less exploration later on, would tidy up the rarely visited squares.`, '', [], '', {}, polOf());
    return { frames };
  },
  Render({ f }: { f: WF }) {
    const cells = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const k = key(r, c);
        const v = f.V[k];
        const cls = k === WALL ? 'wall' : k === GOAL ? 'goal' : k === PIT ? 'pit' : '';
        const tint = v === undefined ? 0 : Math.max(-1, Math.min(1, v));
        cells.push(
          <div
            key={k}
            className={`gw-cell ${cls} ${f.focus === k ? 'focus' : ''} ${f.trail.includes(k) ? 'trail' : ''}`}
            style={cls ? undefined : { ['--v' as string]: tint }}
          >
            {k === GOAL ? '+1' : k === PIT ? '−1' : k === WALL ? '' : (
              <>
                <span className="gw-v">{r2(v ?? 0)}</span>
                {f.pol[k] !== undefined && <span className="gw-a">{ACTS[f.pol[k]][2]}</span>}
              </>
            )}
            {f.agent === k && <span className="gw-agent" aria-label="agent" />}
            {k === key(...START) && <span className="gw-start">S</span>}
          </div>,
        );
      }
    return (
      <div className="ai-viz">
        <div className="gw">{cells}</div>
        <div className="legend">
          <span className="lg t-ok">higher value</span>
          <span className="lg t-bad">lower value</span>
          <span className="lg t-cur">state being updated / agent</span>
        </div>
      </div>
    );
  },
};

/* ================= Multi-armed bandit ================= */

const banditEps = marked(`
def epsilon_greedy(pulls, eps=0.1):
    N = [0] * k; Q = [0.0] * k               #@init
    for t in range(pulls):                   #@loop
        if random() < eps:
            a = randrange(k)                 #@explore
        else:
            a = argmax(Q)                    #@exploit
        r = pull(a)                          # 1 or 0
        N[a] += 1
        Q[a] += (r - Q[a]) / N[a]            #@update
    return Q                                 #@ret
`);

const banditUcb = marked(`
def ucb1(pulls, c=2.0):
    N = [0] * k; Q = [0.0] * k               #@init
    for t in range(1, pulls + 1):            #@loop
        if 0 in N:
            a = N.index(0)                   #@explore
        else:
            a = argmax(Q[i] + sqrt(c * log(t) / N[i])
                       for i in range(k))    #@exploit
        r = pull(a)                          # 1 or 0
        N[a] += 1
        Q[a] += (r - Q[a]) / N[a]            #@update
    return Q                                 #@ret
`);

const ARMS = [0.25, 0.55, 0.4, 0.7];

interface BF extends Frame {
  Q: number[];
  N: number[];
  a: number;
  bonus: number[] | null;
}

export const banditViz: VizDef = {
  id: 'bandit',
  title: 'Exploration vs exploitation: a 4-armed bandit',
  blurb:
    'Four slot machines pay out 1 with hidden probabilities. The agent must try arms to learn about them (explore) while pulling the best one it knows (exploit). The faint line on each bar is the true payout rate the agent cannot see.',
  lang: 'Python',
  input: {
    label: 'Number of pulls',
    default: '40',
    help: 'Use 10 to 200. Compare how often each method picks the best arm (arm 3).',
    random: () => String([20, 40, 80, 150][Math.floor(Math.random() * 4)]),
  },
  variants: [
    { key: 'eps', label: 'ε-greedy', code: banditEps.code },
    { key: 'ucb', label: 'UCB1', code: banditUcb.code },
  ],
  generate(input, variant) {
    const p = nums(input, 1);
    if (!p || !Number.isInteger(p[0])) return { frames: [], error: 'Enter a whole number of pulls, for example 40.' };
    const pulls = p[0];
    if (pulls < 10 || pulls > 200) return { frames: [], error: 'Use between 10 and 200 pulls.' };
    const ucb = variant === 'ucb';
    const L = ucb ? banditUcb.L : banditEps.L;
    const rand = rng(pulls * 31 + (ucb ? 7 : 3));
    const Q = [0, 0, 0, 0];
    const N = [0, 0, 0, 0];
    let regret = 0;
    let total = 0;
    const frames: BF[] = [{ line: L.init, msg: 'No pulls yet, so every estimate is 0.', Q: Q.slice(), N: N.slice(), a: -1, bonus: null }];
    for (let t = 1; t <= pulls; t++) {
      let a: number;
      let line: number;
      let why: string;
      let bonus: number[] | null = null;
      if (ucb) {
        const zero = N.indexOf(0);
        if (zero >= 0) {
          a = zero;
          line = L.explore;
          why = `Arm ${a} has never been pulled, so try it once.`;
        } else {
          bonus = N.map((n) => Math.sqrt((2 * Math.log(t)) / n));
          const score = Q.map((q, i) => q + bonus![i]);
          a = score.indexOf(Math.max(...score));
          line = L.exploit;
          why = `Pick arm ${a}: estimate ${r2(Q[a])} plus uncertainty bonus ${r2(bonus[a])}. Rarely pulled arms get a bigger bonus.`;
        }
      } else if (rand() < 0.1) {
        a = Math.floor(rand() * 4);
        line = L.explore;
        why = `Explore (10% of the time): random arm ${a}.`;
      } else {
        const mx = Math.max(...Q);
        const ties = Q.map((q, i) => (q === mx ? i : -1)).filter((i) => i >= 0);
        a = ties[Math.floor(rand() * ties.length)];
        line = L.exploit;
        why = `Exploit: arm ${a} has the best estimate so far (${r2(Q[a])}).`;
      }
      const rew = rand() < ARMS[a] ? 1 : 0;
      N[a]++;
      const old = Q[a];
      Q[a] += (rew - Q[a]) / N[a];
      total += rew;
      regret += Math.max(...ARMS) - ARMS[a];
      frames.push({
        line,
        msg: `Pull ${t}. ${why} It paid ${rew}, so its estimate goes ${r2(old)} → ${r2(Q[a])}.`,
        Q: Q.slice(),
        N: N.slice(),
        a,
        bonus,
        vars: { t, reward_total: total, regret: r2(regret), best_arm_share: `${Math.round((N[3] / t) * 100)}%` },
      });
    }
    frames.push({
      line: L.ret,
      msg: `After ${pulls} pulls the best arm (3) was chosen ${N[3]} times. Regret ${r2(regret)} is the expected reward lost by not always pulling arm 3.`,
      Q: Q.slice(),
      N: N.slice(),
      a: -1,
      bonus: null,
      vars: { regret: r2(regret) },
    });
    return { frames };
  },
  Render({ f }: { f: BF }) {
    return (
      <div className="ai-viz">
        <div className="arms">
          {ARMS.map((tm, i) => (
            <div key={i} className={`arm ${f.a === i ? 'on' : ''}`}>
              <div className="arm-col">
                <span className="arm-fill" style={{ height: `${f.Q[i] * 100}%` }} />
                <span className="arm-true" style={{ bottom: `${tm * 100}%` }} title="true payout rate" />
              </div>
              <div className="arm-q">{r2(f.Q[i])}</div>
              <div className="arm-n">
                arm {i} · {f.N[i]} pulls
              </div>
            </div>
          ))}
        </div>
        <div className="legend">
          <span className="lg t-cmp">agent's estimate</span>
          <span className="lg t-muted">true rate (hidden from the agent)</span>
          <span className="lg t-cur">arm just pulled</span>
        </div>
      </div>
    );
  },
};

/* ================= PPO clipped objective ================= */

const ppoCode = marked(`
def ppo_clip_objective(ratio, adv, eps):
    # ratio = pi_new(a|s) / pi_old(a|s)
    unclipped = ratio * adv                          #@unclip
    clipped = clip(ratio, 1 - eps, 1 + eps) * adv    #@clip
    return min(unclipped, clipped)                   #@min

# loss = -mean(ppo_clip_objective(...)) over a batch
`);

interface PF extends Frame {
  eps: number;
  adv: number;
  ratio: number;
  done: number[];
}

const ppoObj = (r: number, A: number, eps: number) => Math.min(r * A, Math.max(1 - eps, Math.min(1 + eps, r)) * A);

export const ppoViz: VizDef = {
  id: 'ppo-clip',
  title: 'PPO’s clipped objective',
  blurb:
    'The ratio says how much more likely the new policy makes an action than the old one did. PPO takes the smaller of the plain and the clipped objective, so once the ratio leaves [1 − ε, 1 + ε] in the helpful direction, the gradient becomes zero and the update stops pushing.',
  lang: 'Python',
  input: {
    label: 'Clip ε, advantage A',
    default: '0.2, 1',
    help: 'Try a negative advantage such as 0.2, -1 to see the mirror image. ε is usually 0.1 to 0.3.',
    random: () => `${[0.1, 0.2, 0.3][Math.floor(Math.random() * 3)]}, ${[1, -1, 2, -0.5][Math.floor(Math.random() * 4)]}`,
  },
  code: ppoCode.code,
  generate(input) {
    const p = nums(input, 2);
    if (!p) return { frames: [], error: 'Enter ε and the advantage, for example 0.2, 1.' };
    const [eps, adv] = p;
    if (!(eps > 0 && eps < 0.9)) return { frames: [], error: 'Keep ε between 0.01 and 0.9.' };
    if (!(Math.abs(adv) <= 5) || adv === 0) return { frames: [], error: 'Use a non-zero advantage between -5 and 5.' };
    const L = ppoCode.L;
    const frames: PF[] = [];
    const done: number[] = [];
    const ratios: number[] = [];
    for (let r = 0.4; r <= 1.8001; r += 0.1) ratios.push(Math.round(r * 10) / 10);
    ratios.forEach((r, idx) => {
      const un = r * adv;
      const cl = Math.max(1 - eps, Math.min(1 + eps, r)) * adv;
      const ob = Math.min(un, cl);
      if (idx === 0) {
        frames.push({ line: L.unclip, msg: `Ratio ${r}: the new policy makes this action ${r < 1 ? 'less' : 'more'} likely. Plain objective r·A = ${r2(un)}.`, eps, adv, ratio: r, done: done.slice(), vars: { ratio: r, unclipped: r2(un) } });
        frames.push({ line: L.clip, msg: `Clip the ratio into [${r2(1 - eps)}, ${r2(1 + eps)}] first, then multiply by A: ${r2(cl)}.`, eps, adv, ratio: r, done: done.slice(), vars: { ratio: r, clipped: r2(cl) } });
      }
      done.push(r);
      const flat = ob !== un;
      let msg: string;
      if (flat)
        msg = `Ratio ${r}: min picks the clipped value ${r2(ob)}. It doesn't change with the ratio here, so the gradient is zero and PPO stops pushing this action ${adv > 0 ? 'up' : 'down'}.`;
      else if (r < 1 - eps || r > 1 + eps)
        msg = `Ratio ${r}: outside the band, but in the direction that ${adv > 0 ? 'undoes a good action' : 'makes a bad action more likely'}. min keeps the plain value ${r2(ob)}, so the gradient still pulls it back.`;
      else msg = `Ratio ${r}: inside the band, both terms agree on ${r2(ob)}. Normal policy-gradient update.`;
      frames.push({ line: L.min, msg, eps, adv, ratio: r, done: done.slice(), vars: { ratio: r, objective: r2(ob) } });
    });
    return { frames };
  },
  Render({ f }: { f: PF }) {
    const W = 380;
    const H = 220;
    const pad = 28;
    const ys = [0.4, 1.8].flatMap((r) => [r * f.adv, ppoObj(r, f.adv, f.eps)]);
    const lo = Math.min(...ys, 0);
    const hi = Math.max(...ys, 0);
    const sx = (r: number) => pad + ((r - 0.4) / 1.4) * (W - pad - 8);
    const sy = (v: number) => 8 + (1 - (v - lo) / (hi - lo || 1)) * (H - pad - 8);
    const grid: number[] = [];
    for (let r = 0.4; r <= 1.8001; r += 0.02) grid.push(r);
    const plain = grid.map((r) => `${sx(r)},${sy(r * f.adv)}`).join(' ');
    const obj = grid.map((r) => `${sx(r)},${sy(ppoObj(r, f.adv, f.eps))}`).join(' ');
    const cur = ppoObj(f.ratio, f.adv, f.eps);
    return (
      <div className="ai-viz">
        <svg viewBox={`0 0 ${W} ${H}`} className="ai-svg" role="img" aria-label="PPO objective against ratio">
          <rect x={sx(1 - f.eps)} y={0} width={sx(1 + f.eps) - sx(1 - f.eps)} height={H - pad} className="ai-band" />
          <line x1={pad} y1={sy(0)} x2={W} y2={sy(0)} className="ai-axis" />
          <line x1={sx(1)} y1={0} x2={sx(1)} y2={H - pad} className="ai-axis dash" />
          <polyline points={plain} className="ai-line dash" />
          <polyline points={obj} className="ai-line main" />
          {f.done.map((r) => (
            <circle key={r} cx={sx(r)} cy={sy(ppoObj(r, f.adv, f.eps))} r={2.4} className="ai-dot" />
          ))}
          <circle cx={sx(f.ratio)} cy={sy(cur)} r={6} className="ai-now" />
          {[0.4, 1 - f.eps, 1, 1 + f.eps, 1.8].map((r) => (
            <text key={r} x={sx(r)} y={H - 10} textAnchor="middle" className="ai-lab">
              {r2(r)}
            </text>
          ))}
          <text x={pad + 2} y={14} className="ai-lab">
            objective (A = {f.adv})
          </text>
        </svg>
        <div className="legend">
          <span className="lg t-ok">PPO objective min(r·A, clip(r)·A)</span>
          <span className="lg t-muted">plain r·A</span>
          <span className="lg t-cmp">trust band [1 − ε, 1 + ε]</span>
        </div>
      </div>
    );
  },
};

export const AI_VIZ = [gdViz, attentionViz, samplingViz, gridworldViz, banditViz, ppoViz];
