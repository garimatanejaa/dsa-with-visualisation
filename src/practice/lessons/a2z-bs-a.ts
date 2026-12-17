import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_NX = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int x = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const LOWER = java`
    // first index with a[i] >= x, or n if there is none
    static int lower(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] >= x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }`;

const UPPER = java`
    // first index with a[i] > x, or n if there is none
    static int upper(int[] a, int x) {
        int lo = 0, hi = a.length;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > x) hi = mid; else lo = mid + 1;
        }
        return lo;
    }`;

const IO = 'The program reads n and x, then the n sorted values.';

export const A2Z_BS_A: Lesson[] = [
  {
    id: 'a2z-binary-search',
    gist: `Find the index of x in a sorted array of distinct values, or −1 if it is absent. ${IO}`,
    example: '−1 0 3 5 9 12 with x = 9 → 4.',
    intuition: 'Keep a range [lo, hi] that must contain x if x is present. Look at the middle: if it is x you are done; if it is smaller, x can only be to the right; otherwise only to the left. Each step halves the range, so about log₂ n steps.',
    pattern: { name: 'Binary search on a sorted array', signals: ['Sorted input', 'O(log n) asked', 'Find a value or a boundary'] },
    dryRun: {
      input: '6 9\n-1 0 3 5 9 12',
      steps: [
        { note: 'lo 0, hi 5, mid 2 → 3 < 9: go right.', state: 'lo 3' },
        { note: 'lo 3, hi 5, mid 4 → 9: found.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Linear scan', idea: 'Check every index.', code: java`
for (int i = 0; i < n; i++) if (a[i] == x) return i; return -1;`, tc: 'O(n)', sc: 'O(1)', why: 'Ignores that the array is sorted.' },
      { level: 'optimal', name: 'Iterative binary search', idea: 'Halve [lo, hi] until it is empty.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        int lo = 0, hi = n - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;      // no overflow
            if (a[mid] == x) { ans = mid; break; }
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        System.out.println(ans);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Each comparison throws away half of the range.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Write mid as lo + (hi − lo) / 2 so lo + hi cannot overflow.', 'The loop condition is lo ≤ hi for a closed range.', 'x smaller than everything or larger than everything.'],
    related: ['a2z-lower-bound', 'a2z-search-insert', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-lower-bound',
    gist: `Find the first index whose value is at least x, or n if there is none. ${IO}`,
    example: '1 2 2 3 with x = 2 → 1; with x = 4 → 4.',
    intuition: 'Search for a boundary instead of a value. The predicate “a[i] ≥ x” is false, false, …, then true, true. Use the half-open range [lo, hi): if the middle satisfies it, the answer is mid or to its left, so hi = mid; else lo = mid + 1. When lo meets hi, that is the first true.',
    pattern: { name: 'First true of a monotone predicate', signals: ['First position where something holds', 'Duplicates present'] },
    dryRun: {
      input: '4 2\n1 2 2 3',
      steps: [
        { note: 'lo 0, hi 4, mid 2: 2 ≥ 2 → hi 2.', state: '[0, 2)' },
        { note: 'mid 1: 2 ≥ 2 → hi 1.', state: '[0, 1)' },
        { note: 'mid 0: 1 < 2 → lo 1. lo = hi.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan from the left', idea: 'Return the first i with a[i] ≥ x.', code: java`
for (int i = 0; i < n; i++) if (a[i] >= x) return i; return n;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Binary search on the predicate', idea: 'Half-open range; shrink towards the first true.', code: prog(HEAD, LOWER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        System.out.println(lower(a, x));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'The same halving, aimed at a boundary.', gain: 'Logarithmic, and handles duplicates.' },
    ],
    edgeCases: ['Returns n when every value is smaller than x.', 'Java’s Arrays.binarySearch does not promise the first of several equal values.', 'C++ calls this lower_bound.'],
    related: ['a2z-upper-bound', 'a2z-search-insert', 'a2z-first-last-position'],
    viz: 'binary',
  },
  {
    id: 'a2z-upper-bound',
    gist: `Find the first index whose value is greater than x, or n if there is none. ${IO}`,
    example: '1 2 2 3 with x = 2 → 3.',
    intuition: 'Exactly lower bound with a strict comparison: the predicate is “a[i] > x”. Upper bound minus lower bound is the number of copies of x.',
    pattern: { name: 'First true of a monotone predicate', signals: ['First value strictly greater', 'Counting equal values'] },
    dryRun: {
      input: '4 2\n1 2 2 3',
      steps: [
        { note: 'mid 2: 2 > 2? No → lo 3.', state: '[3, 4)' },
        { note: 'mid 3: 3 > 2 → hi 3. lo = hi.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan from the left', idea: 'First i with a[i] > x.', code: java`
for (int i = 0; i < n; i++) if (a[i] > x) return i; return n;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Binary search with a strict test', idea: 'Same loop as lower bound with > instead of ≥.', code: prog(HEAD, UPPER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        System.out.println(upper(a, x));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'One comparison per halving.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Returns n when no value exceeds x.', 'Returns 0 when every value exceeds x.'],
    related: ['a2z-lower-bound', 'a2z-count-occurrences', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-search-insert',
    gist: `Return the index of x in a sorted array of distinct values, or the index where it would be inserted to keep the order. ${IO}`,
    example: '1 3 5 6: x = 5 → 2, x = 2 → 1, x = 7 → 4.',
    intuition: 'Both answers are the first index whose value is at least x, which is lower bound. If x is there, that index holds it; if not, that is exactly where it would go.',
    pattern: { name: 'Lower bound in disguise', signals: ['Insert position', 'Index or where it would be'] },
    dryRun: {
      input: '4 2\n1 3 5 6',
      steps: [
        { note: 'mid 2: 5 ≥ 2 → hi 2.', state: '[0, 2)' },
        { note: 'mid 1: 3 ≥ 2 → hi 1.', state: '[0, 1)' },
        { note: 'mid 0: 1 < 2 → lo 1.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan', idea: 'First i with a[i] ≥ x.', code: java`
int i = 0; while (i < n && a[i] < x) i++; return i;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Lower bound', idea: 'Reuse the boundary search.', code: prog(HEAD, LOWER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        System.out.println(lower(a, x));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Same as lower bound.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['x larger than all values → n.', 'x smaller than all values → 0.'],
    related: ['a2z-lower-bound', 'a2z-binary-search', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-floor-ceil',
    gist: `Find the floor of x (the largest value ≤ x) and the ceil of x (the smallest value ≥ x) in a sorted array. Print “floor ceil”, using −1 for one that does not exist. ${IO}`,
    example: '3 4 4 7 8 10 with x = 5 → 4 7; with x = 8 → 8 8.',
    intuition: 'Ceil is the value at lower bound (first value ≥ x). Floor is the value just before upper bound (last value ≤ x). Or run one binary search for each, recording the best candidate whenever the middle qualifies.',
    pattern: { name: 'Two boundary searches', signals: ['Closest value below and above', 'Predecessor and successor'] },
    dryRun: {
      input: '6 5\n3 4 4 7 8 10',
      steps: [
        { note: 'Upper bound of 5 is index 3, so floor = a[2] = 4.', state: 'floor 4' },
        { note: 'Lower bound of 5 is index 3, so ceil = a[3] = 7.', state: '4 7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan', idea: 'Track the best value on each side.', code: java`
int fl = -1, ce = -1; for (int v : a) { if (v <= x) fl = v; if (v >= x && ce == -1) ce = v; }`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Lower and upper bound', idea: 'ceil = a[lower], floor = a[upper − 1].', code: prog(HEAD, LOWER, UPPER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        int u = upper(a, x), l = lower(a, x);
        int fl = u > 0 ? a[u - 1] : -1;
        int ce = l < n ? a[l] : -1;
        System.out.println(fl + " " + ce);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Two binary searches.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['x below every value: floor −1.', 'x above every value: ceil −1.', 'This version keeps values non-negative so −1 is unambiguous.'],
    related: ['a2z-lower-bound', 'a2z-upper-bound', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-first-last-position',
    gist: `Find the first and last index of x in a sorted array, printing “−1 −1” if it is absent. ${IO}`,
    example: '5 7 7 8 8 10 with x = 8 → 3 4; with x = 6 → −1 −1.',
    intuition: 'The first index is lower bound. The last index is one before upper bound. If lower bound is n or does not hold x, x is absent. Finding one copy and walking left and right would be O(n) when x repeats many times.',
    pattern: { name: 'Lower and upper bound together', signals: ['Range of equal values', 'Both ends in O(log n)'] },
    dryRun: {
      input: '6 8\n5 7 7 8 8 10',
      steps: [
        { note: 'Lower bound of 8 → 3, and a[3] = 8.', state: 'first 3' },
        { note: 'Upper bound of 8 → 5, so last = 4.', state: '3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan', idea: 'Record the first and the last match.', code: java`
int f = -1, l = -1; for (int i = 0; i < n; i++) if (a[i] == x) { if (f < 0) f = i; l = i; }`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'better', name: 'Find one, then expand', idea: 'Binary search for any copy, then walk both ways.', code: java`
int p = Arrays.binarySearch(a, x); if (p < 0) return; int f = p, l = p; while (f > 0 && a[f - 1] == x) f--; while (l < n - 1 && a[l + 1] == x) l++;`, tc: 'O(log n + copies)', sc: 'O(1)', why: 'Degrades to O(n) if x fills the array.', gain: 'Fast when copies are few.' },
      { level: 'optimal', name: 'Two boundary searches', idea: 'first = lower(x), last = upper(x) − 1.', code: prog(HEAD, LOWER, UPPER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        int f = lower(a, x);
        if (f == n || a[f] != x) { System.out.println("-1 -1"); return; }
        System.out.println(f + " " + (upper(a, x) - 1));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Always two binary searches.', gain: 'Logarithmic even with many copies.' },
    ],
    edgeCases: ['Check a[f] == x before trusting lower bound.', 'An array that is all x gives 0 and n − 1.'],
    related: ['a2z-count-occurrences', 'a2z-lower-bound', 'a2z-upper-bound'],
    viz: 'binary',
  },
  {
    id: 'a2z-count-occurrences',
    gist: `Count how many times x appears in a sorted array. ${IO}`,
    example: '1 1 2 2 2 2 3 with x = 2 → 4.',
    intuition: 'All copies of x sit in one block, from lower bound up to (but not including) upper bound. The count is their difference, which is also 0 when x is absent.',
    pattern: { name: 'Upper bound minus lower bound', signals: ['Frequency in a sorted array', 'Count in a range of values'] },
    dryRun: {
      input: '7 2\n1 1 2 2 2 2 3',
      steps: [
        { note: 'lower(2) = 2.', state: '' },
        { note: 'upper(2) = 6.', state: '6 − 2 = 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count by scanning', idea: 'Add one for every match.', code: java`
int c = 0; for (int v : a) if (v == x) c++;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Difference of two bounds', idea: 'upper(x) − lower(x).', code: prog(HEAD, LOWER, UPPER, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        System.out.println(upper(a, x) - lower(a, x));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Two binary searches, no special case for “absent”.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Absent x gives 0 automatically.', 'Counts values in a range [l, r] as upper(r) − lower(l).'],
    related: ['a2z-first-last-position', 'a2z-upper-bound', 'a2z-count-frequencies'],
    viz: 'binary',
  },
];
