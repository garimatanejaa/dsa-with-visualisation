import { Bars, type Ptr, type Tone } from '../components/parts';
import { marked, parseNums, randInts } from '../lib/marks';
import type { Frame, VizDef } from '../lib/types';

/* ---------------- LCS (2D DP) ---------------- */

const lcs = marked(`
int lcs(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] dp = new int[n + 1][m + 1];            //#init
    for (int i = 1; i <= n; i++) {                 //#iloop
        for (int j = 1; j <= m; j++) {             //#jloop
            if (a.charAt(i - 1) == b.charAt(j - 1)) //#cmp
                dp[i][j] = dp[i - 1][j - 1] + 1;   //#match
            else
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); //#skip
        }
    }
    return dp[n][m];                               //#ret
}
`);

interface DF extends Frame {
  a: string;
  b: string;
  dp: (number | null)[][];
  cur: [number, number] | null;
  deps: [number, number][];
  path: string[];
  match: boolean;
}

export const lcsViz: VizDef = {
  id: 'lcs',
  title: 'Longest common subsequence (2D DP table)',
  blurb: 'dp[i][j] is the LCS of the first i letters of A and the first j letters of B. Each cell needs only its top, left and diagonal neighbours.',
  input: { label: 'Two strings, comma separated', default: 'ABCBDAB, BDCABA', help: 'Up to 8 characters each.' },
  code: lcs.code,
  generate(input) {
    const [a0, b0] = input.split(',').map((s) => (s ?? '').trim().toUpperCase());
    if (!a0 || !b0) return { frames: [], error: 'Give two strings separated by a comma.' };
    if (a0.length > 8 || b0.length > 8) return { frames: [], error: 'Keep each string to 8 characters.' };
    const a = a0;
    const b = b0;
    const n = a.length;
    const m = b.length;
    const L = lcs.L;
    const dp: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : null)));
    const frames: DF[] = [];
    const push = (line: number, msg: string, cur: [number, number] | null, deps: [number, number][] = [], match = false, path: string[] = []) =>
      frames.push({ line, msg, a, b, dp: dp.map((r) => [...r]), cur, deps, path, match, vars: cur ? { i: cur[0], j: cur[1] } : {} });
    push(L.init, 'Row 0 and column 0 are 0: an empty string has no common subsequence.', null);
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = (dp[i - 1][j - 1] as number) + 1;
          push(L.match, `'${a[i - 1]}' = '${b[j - 1]}': take diagonal + 1 = ${dp[i][j]}.`, [i, j], [[i - 1, j - 1]], true);
        } else {
          dp[i][j] = Math.max(dp[i - 1][j] as number, dp[i][j - 1] as number);
          push(L.skip, `'${a[i - 1]}' ≠ '${b[j - 1]}': max(top ${dp[i - 1][j]}, left ${dp[i][j - 1]}) = ${dp[i][j]}.`, [i, j], [
            [i - 1, j],
            [i, j - 1],
          ]);
        }
      }
    }
    // Trace back one LCS.
    const path: string[] = [];
    let i = n;
    let j = m;
    let word = '';
    while (i > 0 && j > 0) {
      path.push(`${i},${j}`);
      if (a[i - 1] === b[j - 1]) {
        word = a[i - 1] + word;
        i--;
        j--;
      } else if ((dp[i - 1][j] as number) >= (dp[i][j - 1] as number)) i--;
      else j--;
    }
    push(L.ret, `LCS length = ${dp[n][m]}. Walking back from the corner gives "${word || '(empty)'}".`, null, [], false, path);
    return { frames };
  },
  Render({ f }: { f: DF }) {
    const m = f.b.length;
    const deps = new Set(f.deps.map(([x, y]) => `${x},${y}`));
    const path = new Set(f.path);
    return (
      <div className="cells-scroll">
        <div className="dp-grid" style={{ ['--cols' as string]: m + 2 }}>
          <div className="dp-h" />
          <div className="dp-h">ε</div>
          {[...f.b].map((c, j) => (
            <div key={j} className={`dp-h ${f.cur && f.cur[1] === j + 1 ? 'on' : ''}`}>
              {c}
            </div>
          ))}
          {f.dp.map((row, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <div className={`dp-h ${f.cur && f.cur[0] === i ? 'on' : ''}`}>{i === 0 ? 'ε' : f.a[i - 1]}</div>
              {row.map((v, j) => {
                const k = `${i},${j}`;
                let t: Tone;
                if (f.cur && f.cur[0] === i && f.cur[1] === j) t = f.match ? 'ok' : 'cur';
                else if (deps.has(k)) t = 'cmp';
                else if (path.has(k)) t = 'pick';
                return (
                  <div key={j} className={`dp-c t-${t ?? 'none'} ${v === null ? 'empty' : ''}`}>
                    {v ?? ''}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  },
};

/* ---------------- Activity selection (greedy) ---------------- */

const act = marked(`
int maxActivities(int[][] iv) {
    Arrays.sort(iv, (x, y) -> x[1] - y[1]);   //#sort
    int count = 0, lastEnd = Integer.MIN_VALUE;
    for (int[] cur : iv) {                    //#loop
        if (cur[0] >= lastEnd) {              //#check
            count++;                          //#pick
            lastEnd = cur[1];
        }
    }
    return count;                             //#ret
}
`);

interface AF extends Frame {
  iv: [number, number][];
  status: ('pick' | 'skip' | null)[];
  cur: number;
  lastEnd: number | null;
  maxT: number;
}

export const activityViz: VizDef = {
  id: 'activity',
  title: 'Activity selection (greedy by earliest finish)',
  blurb: 'Sort meetings by end time and always take the one that finishes first. Finishing early leaves the most room for everything after.',
  input: {
    label: 'Intervals start-end',
    default: '1-4, 3-5, 0-6, 5-7, 3-9, 5-9, 6-10, 8-11, 8-12, 2-14, 12-16',
    random: () =>
      Array.from({ length: 8 }, () => {
        const s = Math.floor(Math.random() * 14);
        return `${s}-${s + 1 + Math.floor(Math.random() * 5)}`;
      }).join(', '),
  },
  code: act.code,
  generate(input) {
    const parts = input.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 1 || parts.length > 12) return { frames: [], error: 'Give between 1 and 12 intervals like 1-4.' };
    const iv0: [number, number][] = [];
    for (const p of parts) {
      const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
      if (!m) return { frames: [], error: `"${p}" should look like 3-7.` };
      const s = Number(m[1]);
      const e = Number(m[2]);
      if (e <= s || e > 40) return { frames: [], error: `In "${p}" the end must be after the start (and at most 40).` };
      iv0.push([s, e]);
    }
    const L = act.L;
    const maxT = Math.max(...iv0.map((x) => x[1]));
    const frames: AF[] = [];
    let iv = iv0;
    let status: AF['status'] = iv.map(() => null);
    let lastEnd: number | null = null;
    let count = 0;
    const push = (line: number, msg: string, cur = -1) =>
      frames.push({ line, msg, iv, status: [...status], cur, lastEnd, maxT, vars: { count, lastEnd: lastEnd ?? '-∞' } });
    push(L.sort, 'Intervals in input order.');
    iv = [...iv0].sort((x, y) => x[1] - y[1]);
    status = iv.map(() => null);
    push(L.sort, 'Sorted by end time. Now one pass from top to bottom.');
    iv.forEach((c, k) => {
      if (lastEnd === null || c[0] >= lastEnd) {
        push(L.check, `[${c[0]}, ${c[1]}) starts at or after ${lastEnd ?? '-∞'}: it fits.`, k);
        count++;
        lastEnd = c[1];
        status[k] = 'pick';
        push(L.pick, `Take it. count = ${count}, lastEnd = ${lastEnd}.`, k);
      } else {
        status[k] = 'skip';
        push(L.check, `[${c[0]}, ${c[1]}) starts before ${lastEnd}: overlaps, skip.`, k);
      }
    });
    push(L.ret, `Maximum non-overlapping activities = ${count}.`);
    return { frames };
  },
  Render({ f }: { f: AF }) {
    const pct = (t: number) => `${(t / f.maxT) * 100}%`;
    return (
      <div className="timeline">
        <div className="tl-rows">
          {f.lastEnd !== null && <div className="tl-mark" style={{ left: pct(f.lastEnd) }}><span>lastEnd</span></div>}
          {f.iv.map(([s, e], k) => (
            <div key={k} className="tl-row">
              <div
                className={`tl-bar ${k === f.cur ? 't-cur' : f.status[k] === 'pick' ? 't-ok' : f.status[k] === 'skip' ? 't-muted' : ''}`}
                style={{ left: pct(s), width: pct(e - s) }}
              >
                {s}–{e}
              </div>
            </div>
          ))}
        </div>
        <div className="tl-axis">
          {Array.from({ length: f.maxT + 1 }, (_, t) => (
            <span key={t} style={{ left: pct(t) }}>
              {t % (f.maxT > 20 ? 4 : 2) === 0 ? t : ''}
            </span>
          ))}
        </div>
      </div>
    );
  },
};

/* ---------------- Sorting ---------------- */

const bubble = marked(`
void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i < n - 1; i++) {          //#outer
        boolean swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {  //#inner
            if (a[j] > a[j + 1]) {             //#cmp
                swap(a, j, j + 1);             //#swap
                swapped = true;
            }
        }
        if (!swapped) break;                   //#early
    }
}
`);
const insertion = marked(`
void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {      //#outer
        int key = a[i], j = i - 1;            //#key
        while (j >= 0 && a[j] > key) {        //#cmp
            a[j + 1] = a[j];                  //#shift
            j--;
        }
        a[j + 1] = key;                       //#place
    }
}
`);
const merge = marked(`
void mergeSort(int[] a, int l, int r) {
    if (l >= r) return;                          //#base
    int mid = (l + r) / 2;                       //#mid
    mergeSort(a, l, mid);
    mergeSort(a, mid + 1, r);
    merge(a, l, mid, r);                         //#merge
}

void merge(int[] a, int l, int mid, int r) {
    int[] tmp = new int[r - l + 1];
    int i = l, j = mid + 1, k = 0;
    while (i <= mid && j <= r)                   //#cmp
        tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = 0; k < tmp.length; k++)             //#copy
        a[l + k] = tmp[k];
}
`);
const quick = marked(`
void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;                  //#base
    int p = partition(a, lo, hi);          //#part
    quickSort(a, lo, p - 1);
    quickSort(a, p + 1, hi);
}

int partition(int[] a, int lo, int hi) {
    int pivot = a[hi], i = lo;             //#pivot
    for (int j = lo; j < hi; j++) {        //#loop
        if (a[j] < pivot) {                //#cmp
            swap(a, i, j);                 //#swap
            i++;
        }
    }
    swap(a, i, hi);                        //#place
    return i;
}
`);

interface SoF extends Frame {
  a: number[];
  tone: Record<number, Tone>;
  ptrs: Ptr[];
}

export const sortViz: VizDef = {
  id: 'sort',
  title: 'Sorting algorithms',
  blurb: 'Compare how each algorithm moves data. Amber means compared, red means moved, green means in its final place.',
  input: { label: 'Array', default: '38, 27, 43, 3, 9, 82, 10, 19', random: () => randInts(10, 1, 60).join(', ') },
  variants: [
    { key: 'bubble', label: 'Bubble', code: bubble.code },
    { key: 'insertion', label: 'Insertion', code: insertion.code },
    { key: 'merge', label: 'Merge', code: merge.code },
    { key: 'quick', label: 'Quick', code: quick.code },
  ],
  generate(input, variant) {
    const a0 = parseNums(input, 2, 12);
    if (typeof a0 === 'string') return { frames: [], error: a0 };
    if (a0.some((x) => x < 0)) return { frames: [], error: 'Use non-negative numbers for the bar chart.' };
    const a = [...a0];
    const n = a.length;
    const frames: SoF[] = [];
    const final = new Set<number>();
    let comps = 0;
    let writes = 0;
    const push = (line: number, msg: string, t: Record<number, Tone> = {}, ptrs: Ptr[] = []) => {
      const tone: Record<number, Tone> = {};
      final.forEach((k) => (tone[k] = 'ok'));
      Object.assign(tone, t);
      frames.push({ line, msg, a: [...a], tone, ptrs, vars: { comparisons: comps, writes } });
    };
    if (variant === 'bubble') {
      const L = bubble.L;
      for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        push(L.outer, `Pass ${i + 1}: the biggest remaining value will bubble to index ${n - 1 - i}.`);
        for (let j = 0; j < n - 1 - i; j++) {
          comps++;
          push(L.cmp, `Compare ${a[j]} and ${a[j + 1]}.`, { [j]: 'cmp', [j + 1]: 'cmp' }, [{ name: 'j', idx: j }]);
          if (a[j] > a[j + 1]) {
            [a[j], a[j + 1]] = [a[j + 1], a[j]];
            writes += 2;
            swapped = true;
            push(L.swap, `Out of order, swap.`, { [j]: 'bad', [j + 1]: 'bad' }, [{ name: 'j', idx: j }]);
          }
        }
        final.add(n - 1 - i);
        if (!swapped) {
          for (let k = 0; k < n; k++) final.add(k);
          push(L.early, 'No swaps in this pass, so the array is already sorted.');
          break;
        }
      }
      for (let k = 0; k < n; k++) final.add(k);
      push(L.outer, `Sorted with ${comps} comparisons.`);
    } else if (variant === 'insertion') {
      const L = insertion.L;
      final.add(0);
      for (let i = 1; i < n; i++) {
        const key = a[i];
        let j = i - 1;
        push(L.key, `Pick key = ${key}. Everything left of index ${i} is sorted.`, { [i]: 'cur' }, [{ name: 'i', idx: i }]);
        while (j >= 0) {
          comps++;
          if (a[j] > key) {
            push(L.cmp, `${a[j]} > ${key}: shift it right.`, { [j]: 'cmp', [j + 1]: 'cur' }, [{ name: 'j', idx: j, color: 'b' }]);
            a[j + 1] = a[j];
            a[j] = key;
            writes++;
            push(L.shift, `Shifted.`, { [j + 1]: 'bad', [j]: 'cur' }, [{ name: 'j', idx: j, color: 'b' }]);
            j--;
          } else {
            push(L.cmp, `${a[j]} ≤ ${key}: stop here.`, { [j]: 'cmp', [j + 1]: 'cur' }, [{ name: 'j', idx: j, color: 'b' }]);
            break;
          }
        }
        a[j + 1] = key;
        writes++;
        for (let k = 0; k <= i; k++) final.add(k);
        push(L.place, `Place ${key} at index ${j + 1}. Prefix [0..${i}] is sorted.`, { [j + 1]: 'pick' });
      }
      push(L.outer, `Sorted with ${comps} comparisons.`);
    } else if (variant === 'merge') {
      const L = merge.L;
      const range = (l: number, r: number, t: Tone = 'win') => Object.fromEntries(Array.from({ length: r - l + 1 }, (_, k) => [l + k, t]));
      const ms = (l: number, r: number) => {
        if (l >= r) return;
        const mid = (l + r) >> 1;
        push(L.mid, `Split [${l}..${r}] into [${l}..${mid}] and [${mid + 1}..${r}].`, range(l, r));
        ms(l, mid);
        ms(mid + 1, r);
        const tmp: number[] = [];
        let i = l;
        let j = mid + 1;
        while (i <= mid && j <= r) {
          comps++;
          push(L.cmp, `Merge: compare ${a[i]} and ${a[j]}, take the smaller.`, { ...range(l, r), [i]: 'cmp', [j]: 'cmp' }, [
            { name: 'i', idx: i },
            { name: 'j', idx: j, color: 'b' },
          ]);
          tmp.push(a[i] <= a[j] ? a[i++] : a[j++]);
        }
        while (i <= mid) tmp.push(a[i++]);
        while (j <= r) tmp.push(a[j++]);
        for (let k = 0; k < tmp.length; k++) {
          a[l + k] = tmp[k];
          writes++;
        }
        if (l === 0 && r === n - 1) for (let k = 0; k < n; k++) final.add(k);
        push(L.copy, `Copy back: [${l}..${r}] is now sorted.`, range(l, r, l === 0 && r === n - 1 ? 'ok' : 'pick'));
      };
      ms(0, n - 1);
      push(L.base, `Sorted with ${comps} comparisons. Merge sort is always O(n log n).`);
    } else {
      const L = quick.L;
      const qs = (lo: number, hi: number) => {
        if (lo > hi) return;
        if (lo === hi) {
          final.add(lo);
          push(L.base, `Single element at ${lo} is in place.`);
          return;
        }
        const pivot = a[hi];
        let i = lo;
        push(L.pivot, `Partition [${lo}..${hi}] around pivot ${pivot}.`, { [hi]: 'pick' }, [{ name: 'i', idx: i, color: 'b' }]);
        for (let j = lo; j < hi; j++) {
          comps++;
          push(L.cmp, `Is ${a[j]} < ${pivot}?`, { [hi]: 'pick', [j]: 'cmp' }, [
            { name: 'i', idx: i, color: 'b' },
            { name: 'j', idx: j },
          ]);
          if (a[j] < pivot) {
            [a[i], a[j]] = [a[j], a[i]];
            writes += 2;
            push(L.swap, `Yes: swap it into the "small" side at i=${i}.`, { [hi]: 'pick', [i]: 'bad', [j]: 'bad' }, [
              { name: 'i', idx: i, color: 'b' },
              { name: 'j', idx: j },
            ]);
            i++;
          }
        }
        [a[i], a[hi]] = [a[hi], a[i]];
        writes += 2;
        final.add(i);
        push(L.place, `Put the pivot ${pivot} at index ${i}. It is now in its final place.`, { [i]: 'ok' });
        qs(lo, i - 1);
        qs(i + 1, hi);
      };
      qs(0, n - 1);
      for (let k = 0; k < n; k++) final.add(k);
      push(L.part, `Sorted with ${comps} comparisons.`);
    }
    return { frames };
  },
  Render({ f }: { f: SoF }) {
    return <Bars values={f.a} tone={f.tone} pointers={f.ptrs} height={170} />;
  },
};
