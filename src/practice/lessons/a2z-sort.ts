import { java } from '../../content/util';
import type { Lesson } from './types';

const IO_HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const IO_MAIN = java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        sort(a);
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}`;

const INPUT_NOTE = ' Here the program reads n and the n values and prints them in increasing order.';

export const A2Z_SORT: Lesson[] = [
  {
    id: 'a2z-selection-sort',
    gist: 'Sort an array by repeatedly selecting the smallest remaining value and moving it to the front.' + INPUT_NOTE,
    example: '13 46 24 52 20 9 → 9 13 20 24 46 52.',
    intuition:
      'Split the array into a sorted prefix and an unsorted rest. In pass i, scan the rest for its minimum and swap it into position i; the prefix grows by one each pass. It always does about n²/2 comparisons, even on sorted input, but at most n − 1 swaps, which matters when writes are expensive.',
    pattern: { name: 'Select the minimum, grow a sorted prefix', signals: ['Few swaps wanted', 'Learning the O(n²) sorts'] },
    dryRun: {
      input: '6\n13 46 24 52 20 9',
      steps: [
        { note: 'Pass 0: minimum 9 at index 5; swap with index 0.', state: '9 | 46 24 52 20 13' },
        { note: 'Pass 1: minimum 13; swap with 46.', state: '9 13 | 24 52 20 46' },
        { note: 'Pass 2: minimum 20; swap with 24.', state: '9 13 20 | 52 24 46' },
        { note: 'Passes 3 and 4 place 24 and 46.', state: '9 13 20 24 46 52' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Extract the minimum into a new list',
        idea: 'Repeatedly find and remove the minimum from a list, appending it to the output.',
        code: java`
List<Integer> rest = new ArrayList<>(); for (int x : a) rest.add(x);
for (int i = 0; i < n; i++) { int m = 0; for (int j = 1; j < rest.size(); j++) if (rest.get(j) < rest.get(m)) m = j; a[i] = rest.remove(m); }`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Same comparisons, plus a second list and costly removals.',
      },
      {
        level: 'optimal',
        name: 'In-place selection sort',
        idea: 'For each i, find the index of the minimum in a[i..] and swap it into a[i].',
        code: IO_HEAD + '\n' + java`
    static void sort(int[] a) {
        int n = a.length;
        for (int i = 0; i < n - 1; i++) {
            int min = i;
            for (int j = i + 1; j < n; j++) if (a[j] < a[min]) min = j;
            int t = a[i]; a[i] = a[min]; a[min] = t;   // one swap per pass
        }
    }
` + '\n' + IO_MAIN,
        tc: 'O(n²) in every case',
        sc: 'O(1)',
        why: 'In place, with at most n − 1 swaps.',
        gain: 'No extra list.',
      },
    ],
    edgeCases: ['Not stable: swapping can move equal values past each other.', 'Already sorted input still costs n²/2 comparisons.'],
    related: ['a2z-bubble-sort', 'a2z-insertion-sort', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'a2z-bubble-sort',
    gist: 'Sort an array by repeatedly swapping adjacent values that are out of order.' + INPUT_NOTE,
    example: '5 1 4 2 8 → 1 2 4 5 8.',
    intuition:
      'One pass from left to right swaps every neighbouring pair that is in the wrong order, which carries the largest value all the way to the end, like a bubble rising. After pass k, the last k positions are final, so each pass can stop earlier. If a whole pass makes no swap, the array is already sorted and you can stop, which makes sorted input O(n).',
    pattern: { name: 'Adjacent swaps, largest bubbles to the end', signals: ['Nearly sorted data', 'Count adjacent swaps (inversions)'] },
    dryRun: {
      input: '5\n5 1 4 2 8',
      steps: [
        { note: 'Pass 1 swaps (5,1), (5,4), (5,2); 8 stays.', state: '1 4 2 5 | 8' },
        { note: 'Pass 2 swaps (4,2).', state: '1 2 4 | 5 8' },
        { note: 'Pass 3 makes no swap, so stop early.', state: '1 2 4 5 8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Full passes every time',
        idea: 'Run n passes over the whole array, swapping out-of-order neighbours.',
        code: java`
for (int pass = 0; pass < n; pass++) for (int j = 0; j + 1 < n; j++) if (a[j] > a[j + 1]) swap(a, j, j + 1);`,
        tc: 'O(n²) always',
        sc: 'O(1)',
        why: 'Re-checks the finished tail and never stops early.',
      },
      {
        level: 'optimal',
        name: 'Shrinking passes with an early exit',
        idea: 'Pass i stops before the last i values; quit when a pass swaps nothing.',
        code: IO_HEAD + '\n' + java`
    static void sort(int[] a) {
        for (int end = a.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int j = 0; j < end; j++)
                if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }
            if (!swapped) break;   // already sorted
        }
    }
` + '\n' + IO_MAIN,
        tc: 'O(n²) worst, O(n) when already sorted',
        sc: 'O(1)',
        why: 'Skips the sorted tail and stops as soon as nothing moves.',
        gain: 'Linear on sorted input.',
      },
    ],
    edgeCases: ['Stable: equal values are never swapped (use >, not ≥).', 'Reverse-sorted input is the worst case.'],
    related: ['a2z-recursive-bubble-sort', 'a2z-selection-sort', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'a2z-insertion-sort',
    gist: 'Sort an array by inserting each value into its place inside the already-sorted part on its left.' + INPUT_NOTE,
    example: '14 9 15 12 6 → 6 9 12 14 15.',
    intuition:
      'This is how you sort cards in your hand. Keep a[0..i−1] sorted. Take a[i], and shift every larger value in the prefix one step right until you find where it belongs, then drop it in. It does very little work when the input is nearly sorted, which is why real libraries use it for small pieces.',
    pattern: { name: 'Insert into a sorted prefix', signals: ['Nearly sorted data', 'Small arrays', 'Online: values arrive one by one'] },
    dryRun: {
      input: '5\n14 9 15 12 6',
      steps: [
        { note: 'Insert 9 before 14.', state: '9 14 | 15 12 6' },
        { note: '15 is already in place.', state: '9 14 15 | 12 6' },
        { note: 'Insert 12: shift 15 and 14 right.', state: '9 12 14 15 | 6' },
        { note: 'Insert 6: shift all four.', state: '6 9 12 14 15' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Insert with repeated swaps',
        idea: 'Swap a[j] with a[j − 1] while it is smaller.',
        code: java`
for (int i = 1; i < n; i++) for (int j = i; j > 0 && a[j - 1] > a[j]; j--) swap(a, j, j - 1);`,
        tc: 'O(n²) worst, O(n) best',
        sc: 'O(1)',
        why: 'Each swap writes two values.',
      },
      {
        level: 'optimal',
        name: 'Insert by shifting',
        idea: 'Hold a[i] in a variable, shift larger values right, write it once.',
        code: IO_HEAD + '\n' + java`
    static void sort(int[] a) {
        for (int i = 1; i < a.length; i++) {
            int key = a[i], j = i - 1;
            while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }   // make room
            a[j + 1] = key;
        }
    }
` + '\n' + IO_MAIN,
        tc: 'O(n²) worst, O(n) best',
        sc: 'O(1)',
        why: 'One write per shift instead of three per swap.',
        gain: 'About a third of the writes.',
      },
    ],
    edgeCases: ['Stable when you shift only strictly larger values.', 'Sorted input does n − 1 comparisons only.'],
    related: ['a2z-recursive-insertion-sort', 'a2z-bubble-sort', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'a2z-merge-sort',
    gist: 'Sort an array with merge sort: split it in half, sort each half, and merge the two sorted halves.' + INPUT_NOTE,
    example: '3 1 2 4 1 5 2 6 4 → 1 1 2 2 3 4 4 5 6.',
    intuition:
      'Merging two sorted lists is easy: repeatedly take the smaller front item. So sort each half recursively and merge. The recursion has log n levels, and each level merges n items in total, giving O(n log n) on every input. The price is an O(n) buffer for merging. It is stable, and the merge step is where inversion counting and reverse-pair problems hook in.',
    pattern: { name: 'Divide and conquer with a linear merge', signals: ['Guaranteed O(n log n)', 'Stable sort needed', 'Counting pairs across halves'] },
    dryRun: {
      input: '4\n4 1 3 2',
      steps: [
        { note: 'Split into [4 1] and [3 2].', state: '[4 1] [3 2]' },
        { note: 'Sort halves recursively.', state: '[1 4] [2 3]' },
        { note: 'Merge: 1, then 2, then 3, then 4.', state: '1 2 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Any O(n²) sort',
        idea: 'Insertion or bubble sort.',
        code: java`
for (int i = 1; i < n; i++) { int k = a[i], j = i - 1; while (j >= 0 && a[j] > k) a[j + 1] = a[j--]; a[j + 1] = k; }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '2·10^5 values means 2·10^10 steps.',
      },
      {
        level: 'better',
        name: 'Recursive merge sort with new arrays',
        idea: 'Copy each half into a fresh array, sort, and merge back.',
        code: java`
int[] L = Arrays.copyOfRange(a, lo, mid), R = Arrays.copyOfRange(a, mid, hi);   // allocates on every call`,
        tc: 'O(n log n)',
        sc: 'O(n log n) total allocations',
        why: 'Allocating at every level is slow in practice.',
        gain: 'O(n log n) time.',
      },
      {
        level: 'optimal',
        name: 'Merge sort with one shared buffer',
        idea: 'Sort a[lo..hi) recursively and merge through a single temp array.',
        code: IO_HEAD + '\n' + java`
    static int[] tmp;

    static void sort(int[] a) { tmp = new int[a.length]; mergeSort(a, 0, a.length); }

    static void mergeSort(int[] a, int lo, int hi) {   // sorts a[lo, hi)
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSort(a, lo, mid);
        mergeSort(a, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }
` + '\n' + IO_MAIN,
        tc: 'O(n log n) in every case',
        sc: 'O(n) buffer + O(log n) stack',
        why: 'One allocation, log n levels of linear merging.',
        gain: 'Fast and predictable.',
      },
    ],
    edgeCases: ['Use <= in the merge to keep equal values in order.', 'mid = (lo + hi) >>> 1 avoids overflow on huge ranges.', 'Size 0 or 1 is already sorted.'],
    related: ['a2z-count-inversions', 'a2z-quick-sort', '/t/sorting'],
    viz: 'sort',
  },
  {
    id: 'a2z-recursive-bubble-sort',
    gist: 'Write bubble sort with recursion: one pass moves the largest value to the end, then sort the remaining prefix recursively.' + INPUT_NOTE,
    example: '6 3 1 → after one pass 3 1 6, then sort [3 1] → 1 3 6.',
    intuition:
      'Bubble sort’s outer loop says “do a pass, then repeat on one fewer element”. That is exactly a recursion on the length: sort(n) does one bubbling pass over a[0..n−1], then calls sort(n − 1). The base case is n = 1. The early-exit trick carries over: if the pass swapped nothing, return immediately.',
    pattern: { name: 'Replace the outer loop with recursion', signals: ['Practise turning loops into recursion'] },
    dryRun: {
      input: '3\n6 3 1',
      steps: [
        { note: 'sort(3): pass swaps (6,3), (6,1).', state: '3 1 | 6' },
        { note: 'sort(2): pass swaps (3,1).', state: '1 | 3 6' },
        { note: 'sort(1): base case.', state: '1 3 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Iterative bubble sort',
        idea: 'Two nested loops.',
        code: java`
for (int end = n - 1; end > 0; end--) for (int j = 0; j < end; j++) if (a[j] > a[j + 1]) swap(a, j, j + 1);`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Correct, but the exercise asks for recursion.',
      },
      {
        level: 'optimal',
        name: 'Recursive outer loop with early exit',
        idea: 'One pass, then recurse on n − 1 unless nothing moved.',
        code: IO_HEAD + '\n' + java`
    static void sort(int[] a) { bubble(a, a.length); }

    static void bubble(int[] a, int n) {
        if (n <= 1) return;
        boolean swapped = false;
        for (int j = 0; j + 1 < n; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }
        if (swapped) bubble(a, n - 1);   // largest is now at n-1
    }
` + '\n' + IO_MAIN,
        tc: 'O(n²) worst, O(n) if sorted',
        sc: 'O(n) stack',
        why: 'Same work as the loop, with the outer loop on the call stack.',
        gain: 'Recursive and still stops early.',
      },
    ],
    edgeCases: ['The stack depth is up to n; fine for a few thousand.', 'n = 1 returns at once.'],
    related: ['a2z-bubble-sort', 'a2z-recursive-insertion-sort', '/t/recursion-backtracking'],
    viz: 'sort',
  },
  {
    id: 'a2z-recursive-insertion-sort',
    gist: 'Write insertion sort with recursion: sort the first n − 1 values recursively, then insert the last one into place.' + INPUT_NOTE,
    example: '5 2 4 → sort [5 2] to 2 5, then insert 4 → 2 4 5.',
    intuition:
      'Insertion sort’s invariant is “the prefix is sorted”. Recursion states it directly: to sort a[0..n−1], first sort a[0..n−2] (trust the recursion), then shift a[n−1] left into its place. The base case is a single element.',
    pattern: { name: 'Recursion on the prefix length', signals: ['Trust the recursive call for the smaller prefix'] },
    dryRun: {
      input: '3\n5 2 4',
      steps: [
        { note: 'sort(3) calls sort(2), which calls sort(1) (base).', state: '5 | 2 4' },
        { note: 'sort(2) inserts 2 before 5.', state: '2 5 | 4' },
        { note: 'sort(3) inserts 4 between them.', state: '2 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Iterative insertion sort',
        idea: 'The usual loop.',
        code: java`
for (int i = 1; i < n; i++) { int k = a[i], j = i - 1; while (j >= 0 && a[j] > k) a[j + 1] = a[j--]; a[j + 1] = k; }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Correct, but the exercise asks for recursion.',
      },
      {
        level: 'optimal',
        name: 'Sort the prefix, insert the last',
        idea: 'Recurse on n − 1, then insert a[n − 1].',
        code: IO_HEAD + '\n' + java`
    static void sort(int[] a) { insertion(a, a.length); }

    static void insertion(int[] a, int n) {
        if (n <= 1) return;
        insertion(a, n - 1);             // a[0..n-2] is now sorted
        int key = a[n - 1], j = n - 2;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
` + '\n' + IO_MAIN,
        tc: 'O(n²) worst, O(n) best',
        sc: 'O(n) stack',
        why: 'The same shifts as the loop version.',
        gain: 'Shows the invariant as recursion.',
      },
    ],
    edgeCases: ['Stack depth n.', 'Stable because only strictly larger values move.'],
    related: ['a2z-insertion-sort', 'a2z-recursive-bubble-sort', '/t/recursion-backtracking'],
    viz: 'sort',
  },
  {
    id: 'a2z-quick-sort',
    gist: 'Sort an array with quick sort: pick a pivot, put smaller values on its left and larger on its right, then sort both sides.' + INPUT_NOTE,
    example: '4 6 2 5 7 9 1 3 → 1 2 3 4 5 6 7 9.',
    intuition:
      'After partitioning around a pivot, the pivot is in its final place and the two sides never need to mix again, so recurse on each side. With a good pivot the sides are balanced and you get O(n log n), in place. A fixed pivot (first or last element) gives O(n²) on sorted input, so pick a random pivot. Many equal values also hurt plain partitions; a three-way split (less, equal, greater) fixes that.',
    pattern: { name: 'Partition around a pivot', signals: ['In-place O(n log n) on average', 'k-th smallest (quickselect uses the same partition)'] },
    dryRun: {
      input: '5\n3 6 1 5 2',
      steps: [
        { note: 'Pivot 3: three-way partition.', state: '[1 2] [3] [5 6]' },
        { note: 'Left side [1 2]: pivot 1.', state: '[1] [2]' },
        { note: 'Right side [5 6]: pivot 6.', state: '[5] [6] → 1 2 3 5 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Quick sort with the first element as pivot',
        idea: 'Lomuto or Hoare partition around a[lo].',
        code: java`
int p = a[lo], i = lo; for (int j = lo + 1; j <= hi; j++) if (a[j] < p) swap(a, ++i, j); swap(a, lo, i);`,
        tc: 'O(n log n) average, O(n²) on sorted input',
        sc: 'O(n) stack worst case',
        why: 'Sorted or reverse-sorted input makes every split 0 vs n − 1.',
      },
      {
        level: 'better',
        name: 'Random pivot',
        idea: 'Swap a random element into the pivot slot first.',
        code: java`
int r = lo + rnd.nextInt(hi - lo + 1); swap(a, lo, r);   // then partition as before`,
        tc: 'O(n log n) expected',
        sc: 'O(log n) expected stack',
        why: 'Still degrades when many values are equal.',
        gain: 'No adversarial sorted input.',
      },
      {
        level: 'optimal',
        name: 'Random pivot, three-way partition',
        idea: 'Split into < pivot, = pivot, > pivot (Dutch flag), recurse on the outer two.',
        code: IO_HEAD + '\n' + java`
    static Random rnd = new Random(7);

    static void sort(int[] a) { quick(a, 0, a.length - 1); }

    static void quick(int[] a, int lo, int hi) {
        while (lo < hi) {
            int p = a[lo + rnd.nextInt(hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;          // a[lo..lt-1] < p, a[gt+1..hi] > p
            while (i <= gt) {
                if (a[i] < p) swap(a, lt++, i++);
                else if (a[i] > p) swap(a, i, gt--);
                else i++;
            }
            if (lt - lo < hi - gt) { quick(a, lo, lt - 1); lo = gt + 1; }   // recurse on the smaller side
            else { quick(a, gt + 1, hi); hi = lt - 1; }
        }
    }

    static void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }
` + '\n' + IO_MAIN,
        tc: 'O(n log n) expected',
        sc: 'O(log n) stack',
        why: 'Random pivots defeat sorted input, the equal block defeats duplicates, and looping on the larger side keeps the stack logarithmic.',
        gain: 'Robust on every input shape.',
      },
    ],
    edgeCases: ['All values equal: three-way partition finishes in one pass.', 'Not stable.', 'Recurse on the smaller side to bound the stack.'],
    related: ['a2z-merge-sort', 'a2z-sort-colors', '/t/sorting'],
    viz: 'sort',
  },
];
