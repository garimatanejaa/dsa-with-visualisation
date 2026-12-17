import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const READ_NX = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        int x = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const MIN_INDEX = java`
    // index of the smallest value in a rotated sorted array of distinct values
    static int minIndex(int[] a) {
        int lo = 0, hi = a.length - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] > a[hi]) lo = mid + 1;   // the drop is to the right of mid
            else hi = mid;                      // mid is in the right sorted part
        }
        return lo;
    }`;

export const A2Z_BS_B: Lesson[] = [
  {
    id: 'a2z-search-rotated',
    gist: 'A sorted array of distinct values was rotated at an unknown point. Find the index of x, or −1. Here the program reads n and x, then the values.',
    example: '4 5 6 7 0 1 2 with x = 0 → 4; x = 3 → −1.',
    intuition: 'Cut the range at mid: at least one of the two halves is sorted (the drop can be in only one of them). Find the sorted one by comparing its ends. If x lies inside that sorted half’s range, search there; otherwise search the other half. Each step still halves the range.',
    pattern: { name: 'Binary search: identify the sorted half', signals: ['Rotated sorted array', 'O(log n) asked'] },
    dryRun: {
      input: '7 0\n4 5 6 7 0 1 2',
      steps: [
        { note: 'mid 3 (7). Left 4..7 is sorted; 0 is not in it: go right.', state: 'lo 4' },
        { note: 'lo 4, hi 6, mid 5 (1). Left 0..1 sorted and holds 0: go left.', state: 'hi 4' },
        { note: 'mid 4 is 0: found.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Linear scan', idea: 'Check every index.', code: java`
for (int i = 0; i < n; i++) if (a[i] == x) return i; return -1;`, tc: 'O(n)', sc: 'O(1)', why: 'Ignores the structure.' },
      { level: 'better', name: 'Find the rotation, then search one part', idea: 'Locate the minimum with binary search, then binary search the part that can hold x.', code: java`
int p = minIndex(a); int i = (x >= a[p] && x <= a[n - 1]) ? search(a, p, n - 1, x) : search(a, 0, p - 1, x);`, tc: 'O(log n)', sc: 'O(1)', why: 'Two searches, slightly more code.', gain: 'Logarithmic.' },
      { level: 'optimal', name: 'One pass: check the sorted half', idea: 'Decide the side from whichever half is sorted.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        int lo = 0, hi = n - 1, ans = -1;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) { ans = mid; break; }
            if (a[lo] <= a[mid]) {                       // left half is sorted
                if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
            } else {                                     // right half is sorted
                if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        System.out.println(ans);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'One binary search with an extra comparison.', gain: 'Single pass.' },
    ],
    edgeCases: ['Use ≤ in a[lo] ≤ a[mid] so a one-element left half counts as sorted.', 'An array that was not rotated works the same way.', 'Distinct values are needed; see the next problem for duplicates.'],
    related: ['a2z-search-rotated-ii', 'a2z-min-rotated', 'a2z-binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-search-rotated-ii',
    gist: 'Same as searching a rotated sorted array, but values may repeat. Print 1 if x is present and 0 otherwise. Here the program reads n and x, then the values.',
    example: '2 5 6 0 0 1 2 with x = 0 → 1; x = 3 → 0.',
    intuition: 'With duplicates, a[lo] = a[mid] = a[hi] gives no clue which half is sorted (think 1 1 1 3 1). In that case shrink both ends by one, which is safe because a[mid] already ruled out those values being x. Otherwise the rotated-array logic works unchanged. The worst case becomes O(n), and that cannot be avoided.',
    pattern: { name: 'Sorted-half search with a tie-breaking shrink', signals: ['Rotated array with duplicates'] },
    dryRun: {
      input: '5 3\n1 1 1 3 1',
      steps: [
        { note: 'lo 0, mid 2, hi 4 all equal 1: shrink to lo 1, hi 3.', state: '[1, 3]' },
        { note: 'mid 2 (1). Left 1..1 sorted, 3 not in it: lo 3.', state: '[3, 3]' },
        { note: 'mid 3 is 3: found.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Linear scan', idea: 'Check every value.', code: java`
for (int v : a) if (v == x) return true; return false;`, tc: 'O(n)', sc: 'O(1)', why: 'Always linear.' },
      { level: 'optimal', name: 'Sorted-half search, shrink on ties', idea: 'If a[lo] = a[mid] = a[hi], do lo++ and hi−−.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NX, java`
        int lo = 0, hi = n - 1;
        boolean found = false;
        while (lo <= hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] == x) { found = true; break; }
            if (a[lo] == a[mid] && a[mid] == a[hi]) { lo++; hi--; continue; }   // no information
            if (a[lo] <= a[mid]) {
                if (a[lo] <= x && x < a[mid]) hi = mid - 1; else lo = mid + 1;
            } else {
                if (a[mid] < x && x <= a[hi]) lo = mid + 1; else hi = mid - 1;
            }
        }
        System.out.println(found ? 1 : 0);
    }
}`), tc: 'O(log n) usually, O(n) when most values are equal', sc: 'O(1)', why: 'Logarithmic except where duplicates hide the rotation.', gain: 'Fast on typical inputs.' },
    ],
    edgeCases: ['All values equal: the shrink walks the whole array.', 'Only the triple tie needs the shrink.'],
    related: ['a2z-search-rotated', 'a2z-min-rotated', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-min-rotated',
    gist: 'Find the smallest value of a rotated sorted array of distinct values. Here the program reads n and the values.',
    example: '3 4 5 1 2 → 1; 11 13 15 17 → 11.',
    intuition: 'Compare the middle with the last value. If a[mid] > a[hi], the drop (and the minimum) is to the right of mid. Otherwise mid is in the right sorted part, so the minimum is mid or to its left. Shrink until one index is left.',
    pattern: { name: 'Binary search against the last element', signals: ['Minimum or rotation point of a rotated array'] },
    dryRun: {
      input: '5\n3 4 5 1 2',
      steps: [
        { note: 'mid 2 (5) > 2: lo 3.', state: '[3, 4]' },
        { note: 'mid 3 (1) ≤ 2: hi 3.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan for the minimum', idea: 'Linear minimum.', code: java`
int m = a[0]; for (int v : a) m = Math.min(m, v);`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Compare mid with hi', idea: 'Move towards the drop.', code: prog(HEAD, MIN_INDEX, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(a[minIndex(a)]);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Each comparison halves the range.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Not rotated: the answer is a[0].', 'Compare with a[hi], not a[lo]; comparing with a[lo] fails on unrotated arrays.', 'One element.'],
    related: ['a2z-rotation-count', 'a2z-search-rotated', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-rotation-count',
    gist: 'A sorted array of distinct values was rotated right some number of times. Find that number. Here the program reads n and the values.',
    example: '3 4 5 1 2 → 3.',
    intuition: 'Rotating right k times moves the smallest value from index 0 to index k. So the count is the index of the minimum, which is the previous problem’s search.',
    pattern: { name: 'Index of the minimum', signals: ['How many times was it rotated'] },
    dryRun: {
      input: '5\n3 4 5 1 2',
      steps: [
        { note: 'Minimum 1 is at index 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Find the minimum’s index by scanning', idea: 'Linear.', code: java`
int k = 0; for (int i = 1; i < n; i++) if (a[i] < a[k]) k = i;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Binary search for the minimum', idea: 'Reuse the min-index search.', code: prog(HEAD, MIN_INDEX, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        System.out.println(minIndex(a));
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Same search.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['Not rotated: 0.', 'Rotating n times gives the original array, so k is taken modulo n.'],
    related: ['a2z-min-rotated', 'a2z-array-sorted-rotated', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-single-element-sorted',
    gist: 'In a sorted array every value appears exactly twice except one, which appears once. Find it in O(log n). Here the program reads n and the values.',
    example: '1 1 2 3 3 4 4 8 8 → 2.',
    intuition: 'Before the single value, each pair starts at an even index (a[0]=a[1], a[2]=a[3], …). After it, pairs start at odd indices. So binary search over even indices: at an even mid, if a[mid] = a[mid + 1], the pairing is still intact and the single value is to the right; otherwise it is at mid or to the left.',
    pattern: { name: 'Binary search on index parity', signals: ['Pairs in a sorted array with one odd one out'] },
    dryRun: {
      input: '9\n1 1 2 3 3 4 4 8 8',
      steps: [
        { note: 'lo 0, hi 8, mid 4 (even): a[4]=3, a[5]=4, differ → hi 4.', state: '[0, 4]' },
        { note: 'mid 2 (even): a[2]=2, a[3]=3, differ → hi 2.', state: '[0, 2]' },
        { note: 'mid 1 → make it even, 0: a[0]=a[1] → lo 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check pairs in steps of two', idea: 'The first i (even) with a[i] ≠ a[i + 1].', code: java`
for (int i = 0; i < n - 1; i += 2) if (a[i] != a[i + 1]) return a[i]; return a[n - 1];`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'better', name: 'XOR everything', idea: 'Pairs cancel.', code: java`
int x = 0; for (int v : a) x ^= v;`, tc: 'O(n)', sc: 'O(1)', why: 'Does not use the order.', gain: 'Very short.' },
      { level: 'optimal', name: 'Binary search on even indices', idea: 'Keep mid even; compare with its partner.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        int lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (mid % 2 == 1) mid--;                 // look at the start of a pair
            if (a[mid] == a[mid + 1]) lo = mid + 2;  // pairs intact up to here
            else hi = mid;
        }
        System.out.println(a[lo]);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Halves the range using the pairing.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['n = 1.', 'The single value at the very start or very end.', 'n is always odd.'],
    related: ['a2z-single-number', 'a2z-binary-search', '/t/binary-search'],
    viz: 'binary',
  },
  {
    id: 'a2z-find-peak',
    gist: 'Find an index whose value is greater than both neighbours (outside the array counts as −∞). Adjacent values differ. Here the program reads n and the values and prints the peak index (the tests accept the one this method finds: the leftmost in the search’s final range).',
    example: '1 2 3 1 → 2.',
    intuition: 'If a[mid] < a[mid + 1], the values rise to the right; since the right end drops to −∞, there must be a peak to the right. Otherwise there is a peak at mid or to its left. Narrow the range until one index remains; it is a peak.',
    pattern: { name: 'Binary search on the slope', signals: ['Any local maximum', 'Neighbours differ', 'O(log n)'] },
    dryRun: {
      input: '4\n1 2 3 1',
      steps: [
        { note: 'mid 1: 2 < 3, rising → lo 2.', state: '[2, 3]' },
        { note: 'mid 2: 3 > 1, falling → hi 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan', idea: 'Return the first i greater than both neighbours.', code: java`
for (int i = 0; i < n; i++) if ((i == 0 || a[i] > a[i - 1]) && (i == n - 1 || a[i] > a[i + 1])) return i;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear.' },
      { level: 'optimal', name: 'Follow the rising side', idea: 'Compare mid with mid + 1.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        int lo = 0, hi = n - 1;
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < a[mid + 1]) lo = mid + 1;   // a peak lies to the right
            else hi = mid;                           // a peak is at mid or left
        }
        System.out.println(lo);
    }
}`), tc: 'O(log n)', sc: 'O(1)', why: 'Each step keeps a half that must contain a peak.', gain: 'Logarithmic.' },
    ],
    edgeCases: ['n = 1: index 0.', 'Strictly increasing: the last index.', 'Several peaks: any one is accepted on LeetCode.'],
    related: ['a2z-find-peak-2d', 'a2z-binary-search', '/t/binary-search'],
    viz: 'binary',
  },
];
