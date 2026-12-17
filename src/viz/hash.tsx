import { Cells, Chips, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

const parts = (input: string) => input.split('|').map((s) => s.trim());

/* ---------------- Complement lookup in a hash map (Two Sum) ---------------- */

const tsCode = marked(`
int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> seen = new HashMap<>();   //#init
    for (int i = 0; i < a.length; i++) {            //#loop
        int need = target - a[i];                   //#need
        if (seen.containsKey(need))                 //#look
            return new int[]{seen.get(need), i};    //#found
        seen.put(a[i], i);                          //#put
    }
    return new int[]{-1, -1};                       //#ret
}
`);

interface HF extends Frame {
  a: number[];
  i: number;
  map: [number, number][];
  hit: number | null;
  look: number | null;
  added: number | null;
  found: [number, number] | null;
}

export const hashComplementViz: VizDef = {
  id: 'hash-complement',
  title: 'Complement lookup in a hash map',
  blurb: 'For each number, the partner it needs is target minus it. A hash map of the numbers already passed answers "have I seen the partner?" in one step, so one pass is enough.',
  input: {
    label: 'Numbers | target',
    default: '2, 7, 11, 15 | 9',
    help: 'The numbers stay in their original order.',
    random: () => {
      const a = randInts(7, 1, 20);
      const i = Math.floor(Math.random() * 7);
      let j = Math.floor(Math.random() * 7);
      if (j === i) j = (i + 3) % 7;
      return `${a.join(', ')} | ${a[i] + a[j]}`;
    },
  },
  code: tsCode.code,
  generate(input) {
    const [pa, pt] = parts(input);
    const a = parseNums(pa ?? '', 2, 14);
    if (typeof a === 'string') return { frames: [], error: a };
    const t = Number(pt);
    if (pt === undefined || !Number.isInteger(t)) return { frames: [], error: 'Add the target after a |, like 2, 7, 11 | 9.' };
    const L = tsCode.L;
    const frames: HF[] = [];
    const map = new Map<number, number>();
    const push = (line: number, msg: string, i: number, extra: Partial<HF> = {}) =>
      frames.push({ line, msg, a, i, map: [...map.entries()], hit: null, look: null, added: null, found: null, vars: { i: i < 0 ? '-' : i, target: t }, ...extra });
    push(L.init, 'Start with an empty map from value to index.', -1);
    for (let i = 0; i < a.length; i++) {
      const need = t - a[i];
      push(L.need, `i = ${i}: a[i] = ${a[i]}, so its partner is ${t} − ${a[i]} = ${need}.`, i, { look: need, vars: { i, 'a[i]': a[i], need } });
      if (map.has(need)) {
        const j = map.get(need)!;
        push(L.found, `${need} is in the map at index ${j}. Answer: ${j} and ${i}.`, i, { look: need, hit: need, found: [j, i], vars: { i, need, answer: `${j}, ${i}` } });
        return { frames };
      }
      push(L.look, `${need} is not in the map yet, so no partner so far.`, i, { look: need, vars: { i, need } });
      if (!map.has(a[i])) map.set(a[i], i);
      push(L.put, `Store ${a[i]} → ${i}, so a later number can find it.`, i, { added: a[i], vars: { i, 'map size': map.size } });
    }
    push(L.ret, 'The scan finished without a match, so no pair adds up to the target.', -1);
    return { frames };
  },
  Render({ f }: { f: HF }) {
    const tone: Record<number, Tone> = {};
    for (let k = 0; k < f.i; k++) tone[k] = 'muted';
    if (f.i >= 0) tone[f.i] = 'cur';
    if (f.found) {
      tone[f.found[0]] = 'ok';
      tone[f.found[1]] = 'ok';
    }
    const items = f.map.map(([k, v]) => `${k} → ${v}`);
    const mtone: Record<number, Tone> = {};
    f.map.forEach(([k], idx) => {
      if (f.hit !== null && k === f.hit) mtone[idx] = 'ok';
      else if (f.added !== null && k === f.added) mtone[idx] = 'pick';
    });
    return (
      <div className="viz-stack">
        <Cells values={f.a} tone={tone} pointers={f.i >= 0 ? [{ name: 'i', idx: f.i }] : []} />
        {f.look !== null && <Chips label="Looking for" items={[f.look]} tone={{ 0: f.hit !== null ? 'ok' : 'cmp' }} />}
        <Chips label="Map: value → index" items={items} tone={mtone} empty="empty" />
      </div>
    );
  },
};

/* ---------------- Counting with a hash map ---------------- */

const cntCode = marked(`
Map<Integer, Integer> count(int[] a) {
    Map<Integer, Integer> freq = new HashMap<>();   //#init
    for (int x : a) {                               //#loop
        int c = freq.getOrDefault(x, 0);            //#get
        freq.put(x, c + 1);                         //#put
    }
    return freq;                                    //#ret
}
`);

interface CF extends Frame {
  a: number[];
  i: number;
  map: [number, number][];
  key: number | null;
  dup: boolean;
  best: number | null;
}

export const hashCountViz: VizDef = {
  id: 'hash-count',
  title: 'Counting with a hash map',
  blurb: 'One pass fills a map from each value to how often it appears. Duplicates, the most or least frequent value, and "seen before?" questions all read straight off the map.',
  input: {
    label: 'Numbers',
    default: '4, 1, 4, 2, 1, 4, 3',
    random: () => randInts(9, 1, 6).join(', '),
  },
  code: cntCode.code,
  generate(input) {
    const a = parseNums(input, 1, 16);
    if (typeof a === 'string') return { frames: [], error: a };
    const L = cntCode.L;
    const frames: CF[] = [];
    const map = new Map<number, number>();
    const bestKey = () => {
      let b: number | null = null;
      for (const [k, v] of map) if (b === null || v > map.get(b)!) b = k;
      return b;
    };
    const push = (line: number, msg: string, i: number, key: number | null, dup = false) =>
      frames.push({ line, msg, a, i, map: [...map.entries()], key, dup, best: bestKey(), vars: { i: i < 0 ? '-' : i, distinct: map.size } });
    push(L.init, 'Start with an empty map from value to count.', -1, null);
    for (let i = 0; i < a.length; i++) {
      const x = a[i];
      const c = map.get(x) ?? 0;
      push(L.get, c === 0 ? `${x} is new: its count is 0 so far.` : `${x} was seen before: count ${c}. A duplicate shows up here.`, i, x, c > 0);
      map.set(x, c + 1);
      push(L.put, `Count of ${x} becomes ${c + 1}.`, i, x, c > 0);
    }
    const b = bestKey();
    push(L.ret, b === null ? 'Nothing to count.' : `Done. ${map.size} distinct values; the most frequent is ${b}, seen ${map.get(b)} times.`, -1, b);
    return { frames };
  },
  Render({ f }: { f: CF }) {
    const tone: Record<number, Tone> = {};
    for (let k = 0; k < f.i; k++) tone[k] = 'muted';
    if (f.i >= 0) tone[f.i] = f.dup ? 'cmp' : 'cur';
    const mtone: Record<number, Tone> = {};
    f.map.forEach(([k], idx) => {
      if (k === f.key) mtone[idx] = f.dup ? 'cmp' : 'pick';
      else if (k === f.best) mtone[idx] = 'win';
    });
    return (
      <div className="viz-stack">
        <Cells values={f.a} tone={tone} pointers={f.i >= 0 ? [{ name: 'i', idx: f.i }] : []} />
        <Chips label="Map: value → count" items={f.map.map(([k, v]) => `${k} → ${v}`)} tone={mtone} empty="empty" />
      </div>
    );
  },
};
