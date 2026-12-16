import { Bars, Cells, Chips, type Ptr, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

/* ---------------- Kadane ---------------- */

const kadane = marked(`
int maxSubArray(int[] nums) {
    int best = nums[0], cur = 0, start = 0;     //#init
    for (int i = 0; i < nums.length; i++) {     //#loop
        cur += nums[i];                         //#add
        if (cur > best) best = cur;             //#best
        if (cur < 0) { cur = 0; start = i + 1; } //#reset
    }
    return best;                                //#ret
}
`);

interface KF extends Frame {
  a: number[];
  i: number;
  start: number;
  bl: number;
  br: number;
}

export const kadaneViz: VizDef = {
  id: 'kadane',
  title: "Kadane's algorithm",
  blurb: 'Extend the running sum while it helps, drop it the moment it goes negative. The green band is the best subarray so far.',
  input: { label: 'Array', default: '-2, 1, -3, 4, -1, 2, 1, -5, 4', random: () => randInts(9, -6, 7).join(', ') },
  code: kadane.code,
  generate(input) {
    const a = parseNums(input, 1, 14);
    if (typeof a === 'string') return { frames: [], error: a };
    const L = kadane.L;
    const frames: KF[] = [];
    let best = a[0];
    let cur = 0;
    let start = 0;
    let bl = 0;
    let br = 0;
    const push = (line: number, msg: string, i: number) =>
      frames.push({ line, msg, a, i, start, bl, br, vars: { cur, best, start } });
    push(L.init, 'Start with best = first element, running sum cur = 0.', -1);
    for (let i = 0; i < a.length; i++) {
      push(L.loop, `Look at index ${i} (value ${a[i]}).`, i);
      cur += a[i];
      push(L.add, `Add it: cur = ${cur}.`, i);
      if (cur > best) {
        best = cur;
        bl = start;
        br = i;
        push(L.best, `cur beats best, so best = ${best} for range [${bl}..${br}].`, i);
      }
      if (cur < 0) {
        cur = 0;
        start = i + 1;
        push(L.reset, 'Running sum went negative. It can only hurt what follows, so reset it.', i);
      }
    }
    push(L.ret, `Done. Maximum subarray sum is ${best}, range [${bl}..${br}].`, -1);
    return { frames };
  },
  Render({ f }: { f: KF }) {
    const tone: Record<number, Tone> = {};
    f.a.forEach((_, k) => {
      if (k >= f.bl && k <= f.br) tone[k] = 'ok';
      if (f.i >= 0 && k >= f.start && k <= f.i) tone[k] = 'win';
    });
    if (f.i >= 0) tone[f.i] = 'cur';
    const ptrs: Ptr[] = [];
    if (f.i >= 0) ptrs.push({ name: 'i', idx: f.i });
    if (f.start < f.a.length && f.i >= 0) ptrs.push({ name: 'start', idx: f.start, color: 'b' });
    return (
      <>
        <Cells values={f.a} tone={tone} pointers={ptrs} />
        <div className="legend">
          <span className="lg t-win">current window</span>
          <span className="lg t-ok">best so far</span>
        </div>
      </>
    );
  },
};

/* ---------------- Trapping rain water ---------------- */

const trap = marked(`
int trap(int[] h) {
    int l = 0, r = h.length - 1;                 //#init
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {                              //#loop
        if (h[l] < h[r]) {                       //#cmp
            leftMax = Math.max(leftMax, h[l]);   //#lmax
            water += leftMax - h[l];             //#lwater
            l++;
        } else {
            rightMax = Math.max(rightMax, h[r]); //#rmax
            water += rightMax - h[r];            //#rwater
            r--;
        }
    }
    return water;                                //#ret
}
`);

interface TF extends Frame {
  h: number[];
  l: number;
  r: number;
  w: number[];
  focus: number;
}

export const trapViz: VizDef = {
  id: 'trap',
  title: 'Trapping rain water (two pointers)',
  blurb: 'The shorter side decides the water level. Move the pointer on the shorter side; its max so far bounds the water above it.',
  input: { label: 'Heights', default: '0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1', random: () => randInts(11, 0, 6).join(', ') },
  code: trap.code,
  generate(input) {
    const h = parseNums(input, 2, 16);
    if (typeof h === 'string') return { frames: [], error: h };
    if (h.some((x) => x < 0)) return { frames: [], error: 'Heights cannot be negative.' };
    const L = trap.L;
    const frames: TF[] = [];
    const w = h.map(() => 0);
    let l = 0;
    let r = h.length - 1;
    let lm = 0;
    let rm = 0;
    let water = 0;
    const push = (line: number, msg: string, focus = -1) =>
      frames.push({ line, msg, h, l, r, w: [...w], focus, vars: { l, r, leftMax: lm, rightMax: rm, water } });
    push(L.init, 'Pointers at both ends. Nothing trapped yet.');
    while (l < r) {
      push(L.cmp, `Compare h[l]=${h[l]} with h[r]=${h[r]}.`);
      if (h[l] < h[r]) {
        lm = Math.max(lm, h[l]);
        push(L.lmax, `Left side is shorter, so leftMax = ${lm} decides the level at l=${l}.`, l);
        w[l] = lm - h[l];
        water += w[l];
        push(L.lwater, w[l] > 0 ? `Trap ${w[l]} unit(s) above index ${l}. Total ${water}.` : `No water above index ${l}.`, l);
        l++;
      } else {
        rm = Math.max(rm, h[r]);
        push(L.rmax, `Right side is shorter or equal, so rightMax = ${rm} decides the level at r=${r}.`, r);
        w[r] = rm - h[r];
        water += w[r];
        push(L.rwater, w[r] > 0 ? `Trap ${w[r]} unit(s) above index ${r}. Total ${water}.` : `No water above index ${r}.`, r);
        r--;
      }
    }
    push(L.ret, `Pointers met. Total trapped water = ${water}.`);
    return { frames };
  },
  Render({ f }: { f: TF }) {
    const tone: Record<number, Tone> = {};
    f.h.forEach((_, k) => {
      if (k < f.l || k > f.r) tone[k] = 'muted';
    });
    if (f.focus >= 0) tone[f.focus] = 'cur';
    return <Bars values={f.h} water={f.w} tone={tone} pointers={[{ name: 'l', idx: f.l }, { name: 'r', idx: f.r, color: 'b' }]} />;
  },
};

/* ---------------- Sliding window ---------------- */

const lsw = marked(`
int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();  //#init
    int best = 0, left = 0;
    for (int right = 0; right < s.length(); right++) { //#loop
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left)  //#check
            left = last.get(c) + 1;                      //#jump
        last.put(c, right);                              //#put
        best = Math.max(best, right - left + 1);         //#best
    }
    return best;                                         //#ret
}
`);

interface SF extends Frame {
  s: string[];
  left: number;
  right: number;
  bl: number;
  br: number;
  map: [string, number][];
  dup: number;
}

export const windowViz: VizDef = {
  id: 'window',
  title: 'Longest substring without repeating characters',
  blurb: 'Grow the window on the right. When a character repeats inside it, jump left past the previous copy in one move.',
  input: {
    label: 'String',
    default: 'abcabcbb',
    random: () => Array.from({ length: 10 }, () => 'abcdef'[Math.floor(Math.random() * 6)]).join(''),
  },
  code: lsw.code,
  generate(input) {
    const str = input.replace(/\s+/g, '');
    if (!str) return { frames: [], error: 'Type a string.' };
    if (str.length > 16) return { frames: [], error: 'Keep it to 16 characters.' };
    const s = [...str];
    const L = lsw.L;
    const frames: SF[] = [];
    const last = new Map<string, number>();
    let best = 0;
    let left = 0;
    let bl = 0;
    let br = -1;
    const push = (line: number, msg: string, right: number, dup = -1) =>
      frames.push({ line, msg, s, left, right, bl, br, map: [...last.entries()], dup, vars: { left, right: right < 0 ? '-' : right, best } });
    push(L.init, 'Empty window, empty map of last positions.', -1);
    for (let right = 0; right < s.length; right++) {
      const c = s[right];
      push(L.loop, `Extend right to ${right} ('${c}').`, right);
      const prev = last.get(c);
      if (prev !== undefined && prev >= left) {
        push(L.check, `'${c}' was last seen at ${prev}, which is inside the window.`, right, prev);
        left = prev + 1;
        push(L.jump, `Jump left to ${left}, just past the old '${c}'.`, right);
      }
      last.set(c, right);
      push(L.put, `Record last['${c}'] = ${right}.`, right);
      if (right - left + 1 > best) {
        best = right - left + 1;
        bl = left;
        br = right;
      }
      push(L.best, `Window length ${right - left + 1}. Best = ${best}.`, right);
    }
    push(L.ret, `Longest window: "${s.slice(bl, br + 1).join('')}" with length ${best}.`, -1);
    return { frames };
  },
  Render({ f }: { f: SF }) {
    const tone: Record<number, Tone> = {};
    f.s.forEach((_, k) => {
      if (f.right < 0 && k >= f.bl && k <= f.br) tone[k] = 'ok';
      else if (f.right >= 0 && k >= f.left && k <= f.right) tone[k] = 'win';
      else if (f.right >= 0 && k < f.left) tone[k] = 'muted';
    });
    if (f.dup >= 0) tone[f.dup] = 'bad';
    if (f.right >= 0) tone[f.right] = 'cur';
    const ptrs: Ptr[] = f.right >= 0 ? [{ name: 'L', idx: f.left, color: 'b' }, { name: 'R', idx: f.right }] : [];
    return (
      <>
        <Cells values={f.s} tone={tone} pointers={ptrs} />
        <Chips label="last index map" items={f.map.map(([k, v]) => `${k}→${v}`)} empty="{}" />
      </>
    );
  },
};

/* ---------------- Binary search ---------------- */

const bs = marked(`
int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;          //#init
    while (lo <= hi) {                      //#loop
        int mid = lo + (hi - lo) / 2;       //#mid
        if (a[mid] == target) return mid;   //#found
        if (a[mid] < target) lo = mid + 1;  //#right
        else hi = mid - 1;                  //#left
    }
    return -1;                              //#ret
}
`);

interface BF extends Frame {
  a: number[];
  lo: number;
  hi: number;
  mid: number;
  found: number;
}

export const binaryViz: VizDef = {
  id: 'binary',
  title: 'Binary search',
  blurb: 'Every comparison throws away half of the remaining range. Greyed cells are already ruled out.',
  input: {
    label: 'Sorted array | target',
    default: '2, 5, 8, 12, 16, 23, 38, 56, 72, 91 | 23',
    help: 'Numbers are sorted for you. Put the target after a |.',
    random: () => {
      const a = [...new Set(randInts(12, 1, 99))].sort((x, y) => x - y);
      const t = Math.random() < 0.8 ? a[Math.floor(Math.random() * a.length)] : 50;
      return `${a.join(', ')} | ${t}`;
    },
  },
  code: bs.code,
  generate(input) {
    const [arrPart, tPart] = input.split('|');
    const a0 = parseNums(arrPart ?? '', 1, 16);
    if (typeof a0 === 'string') return { frames: [], error: a0 };
    const t = Number((tPart ?? '').trim());
    if (!tPart || !Number.isFinite(t)) return { frames: [], error: 'Add a target after |, for example "1, 3, 5 | 3".' };
    const a = [...a0].sort((x, y) => x - y);
    const L = bs.L;
    const frames: BF[] = [];
    let lo = 0;
    let hi = a.length - 1;
    const push = (line: number, msg: string, mid = -1, found = -1) =>
      frames.push({ line, msg, a, lo, hi, mid, found, vars: { lo, hi, mid: mid < 0 ? '-' : mid, target: t } });
    push(L.init, `Search for ${t} in the whole range [0..${hi}].`);
    while (lo <= hi) {
      const mid = lo + Math.floor((hi - lo) / 2);
      push(L.mid, `mid = ${mid}, a[mid] = ${a[mid]}.`, mid);
      if (a[mid] === t) {
        push(L.found, `Found ${t} at index ${mid}.`, mid, mid);
        return { frames };
      }
      if (a[mid] < t) {
        lo = mid + 1;
        push(L.right, `${a[mid]} < ${t}, so the target is to the right. lo = ${lo}.`, mid);
      } else {
        hi = mid - 1;
        push(L.left, `${a[mid]} > ${t}, so the target is to the left. hi = ${hi}.`, mid);
      }
    }
    push(L.ret, `lo passed hi. ${t} is not in the array, return -1.`);
    return { frames };
  },
  Render({ f }: { f: BF }) {
    const tone: Record<number, Tone> = {};
    f.a.forEach((_, k) => {
      if (k < f.lo || k > f.hi) tone[k] = 'muted';
    });
    if (f.mid >= 0) tone[f.mid] = 'cmp';
    if (f.found >= 0) tone[f.found] = 'ok';
    const ptrs: Ptr[] = [];
    if (f.lo < f.a.length) ptrs.push({ name: 'lo', idx: f.lo, color: 'b' });
    if (f.hi >= 0) ptrs.push({ name: 'hi', idx: f.hi, color: 'c' });
    if (f.mid >= 0) ptrs.push({ name: 'mid', idx: f.mid });
    return <Cells values={f.a} tone={tone} pointers={ptrs} />;
  },
};
