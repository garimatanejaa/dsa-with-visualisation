import { java } from '../../content/util';
import type { Lesson } from './types';

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const PRINT = java`
        StringBuilder sb = new StringBuilder();
        for (int x : a) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());`;

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

export const A2Z_ARR_A: Lesson[] = [
  {
    id: 'a2z-largest-element',
    gist: 'Find the largest value in an array. Here the program reads n and the values and prints the largest.',
    example: '3 2 1 5 2 → 5.',
    intuition: 'Sorting and taking the last value works but does far more than needed. One pass that keeps the best value seen so far answers it in O(n), and you cannot do better because every value must be looked at once.',
    pattern: { name: 'Running maximum', signals: ['Largest, smallest, best so far'] },
    dryRun: {
      input: '5\n3 2 1 5 2',
      steps: [
        { note: 'Start with max = 3.', state: 'max 3' },
        { note: '2 and 1 are smaller.', state: 'max 3' },
        { note: '5 is bigger.', state: 'max 5' },
        { note: '2 is smaller; done.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort and take the last', idea: 'Arrays.sort, then a[n − 1].', code: java`
Arrays.sort(a); return a[n - 1];`, tc: 'O(n log n)', sc: 'O(1) to O(n) depending on the sort', why: 'Orders everything just to read one value.' },
      { level: 'optimal', name: 'One pass', idea: 'Track the largest value seen so far.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int max = a[0];
        for (int x : a) if (x > max) max = x;
        System.out.println(max);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Every value is read exactly once.', gain: 'Linear and no reordering.' },
    ],
    edgeCases: ['Start max at a[0], not 0, so all-negative arrays work.', 'n = 1 returns that value.'],
    related: ['a2z-second-largest', 'a2z-leaders', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-second-largest',
    gist: 'Find the second largest distinct value in an array without sorting. Here the program reads n and the values and prints it, or −1 if every value is the same.',
    example: '1 2 4 7 7 5 → 5 (7 is the largest, and the repeated 7 does not count).',
    intuition: 'Keep two variables, largest and second. When a value beats largest, the old largest becomes second. When it is strictly between them, it becomes the new second. Equal-to-largest values are skipped, which is what makes the answer “distinct”.',
    pattern: { name: 'Top two in one pass', signals: ['Second best, top k with tiny k'] },
    dryRun: {
      input: '6\n1 2 4 7 7 5',
      steps: [
        { note: '1, 2, 4 each become the new largest.', state: 'L 4, S 2' },
        { note: '7 beats L.', state: 'L 7, S 4' },
        { note: '7 again equals L: skip.', state: 'L 7, S 4' },
        { note: '5 is between S and L.', state: 'L 7, S 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort, then scan from the end', idea: 'Sort and walk back past copies of the maximum.', code: java`
Arrays.sort(a); for (int i = n - 2; i >= 0; i--) if (a[i] != a[n - 1]) return a[i]; return -1;`, tc: 'O(n log n)', sc: 'O(1)', why: 'Sorting is overkill.' },
      { level: 'better', name: 'Two passes', idea: 'Find the largest, then the largest value below it.', code: java`
int L = max(a); long S = Long.MIN_VALUE; for (int x : a) if (x != L && x > S) S = x;`, tc: 'O(n)', sc: 'O(1)', why: 'Linear, but reads the array twice.', gain: 'No sort.' },
      { level: 'optimal', name: 'One pass with two variables', idea: 'Update largest and second together.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        long largest = Long.MIN_VALUE, second = Long.MIN_VALUE;
        for (int x : a) {
            if (x > largest) { second = largest; largest = x; }
            else if (x < largest && x > second) second = x;
        }
        System.out.println(second == Long.MIN_VALUE ? -1 : second);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'A single scan.', gain: 'One pass.' },
    ],
    edgeCases: ['All values equal: no second largest, print −1.', 'Use a sentinel below every int (a long) so negatives work.', 'Duplicates of the maximum must not count.'],
    related: ['a2z-largest-element', 'a2z-highest-lowest-frequency', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-array-sorted-rotated',
    gist: 'Could the array be a non-decreasing array rotated by some amount (possibly zero)? Here the program reads n and the values and prints true or false.',
    example: '3 4 5 1 2 → true; 2 1 3 4 → false; 1 1 1 → true.',
    intuition: 'Walk around the array as a circle and count the places where a value is followed by a smaller one (a “drop”), including the wrap from the last element back to the first. A sorted array rotated once has exactly one drop (at the cut), and an unrotated sorted array has zero or one counting the wrap. Two or more drops means it cannot be a rotation of a sorted array.',
    pattern: { name: 'Count descents around a circle', signals: ['Rotated sorted array', 'Wrap-around comparison with i and (i + 1) % n'] },
    dryRun: {
      input: '5\n3 4 5 1 2',
      steps: [
        { note: 'Pairs 3→4, 4→5 rise.', state: 'drops 0' },
        { note: '5→1 drops.', state: 'drops 1' },
        { note: '1→2 rises; wrap 2→3 rises.', state: 'drops 1 → true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every rotation', idea: 'For each shift r, check if the rotated array is sorted.', code: java`
for (int r = 0; r < n; r++) { boolean ok = true; for (int i = 0; i + 1 < n; i++) if (a[(i + r) % n] > a[(i + r + 1) % n]) ok = false; if (ok) return true; }
return false;`, tc: 'O(n²)', sc: 'O(1)', why: 'Repeats nearly the same check n times.' },
      { level: 'optimal', name: 'Count circular drops', idea: 'True when a[i] > a[(i + 1) % n] happens at most once.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int drops = 0;
        for (int i = 0; i < n; i++) if (a[i] > a[(i + 1) % n]) drops++;   // includes the wrap
        System.out.println(drops <= 1);
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'The rotation point is the only allowed drop.', gain: 'Linear.' },
    ],
    edgeCases: ['n = 1 is always true.', 'All equal values have zero drops.', 'The wrap pair (last, first) must be counted.'],
    related: ['a2z-min-rotated', 'a2z-search-rotated', '/t/binary-search'],
  },
  {
    id: 'a2z-remove-duplicates-sorted',
    gist: 'In a sorted array, keep one copy of each value at the front, in place, and report how many distinct values there are. Here the program reads n and the sorted values and prints k, then the first k values on the next line.',
    example: '0 0 1 1 1 2 2 3 3 4 → k = 5, front 0 1 2 3 4.',
    intuition: 'Because the array is sorted, duplicates are next to each other. Use a slow pointer k marking the end of the unique prefix and a fast pointer i scanning. Whenever a[i] differs from the last kept value a[k − 1], copy it to a[k] and grow k.',
    pattern: { name: 'Slow and fast pointers (read/write)', signals: ['Modify an array in place', 'Sorted input with duplicates'] },
    dryRun: {
      input: '6\n1 1 2 2 2 3',
      steps: [
        { note: 'Keep a[0] = 1.', state: 'k 1: [1]' },
        { note: 'i = 2 sees 2 ≠ 1, write it.', state: 'k 2: [1 2]' },
        { note: 'i = 5 sees 3 ≠ 2, write it.', state: 'k 3: [1 2 3]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'TreeSet', idea: 'Put everything in a sorted set and copy it back.', code: java`
TreeSet<Integer> s = new TreeSet<>(); for (int x : a) s.add(x); int k = 0; for (int x : s) a[k++] = x;`, tc: 'O(n log n)', sc: 'O(n)', why: 'Ignores that the input is already sorted.' },
      { level: 'optimal', name: 'Two pointers', idea: 'Write a[i] at a[k] whenever it differs from a[k − 1].', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int k = n == 0 ? 0 : 1;
        for (int i = 1; i < n; i++)
            if (a[i] != a[k - 1]) a[k++] = a[i];   // new value: append to the unique prefix
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < k; i++) sb.append(a[i]).append(' ');
        System.out.println(k);
        System.out.println(sb.toString().trim());
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'One scan, writing in place.', gain: 'No extra set.' },
    ],
    edgeCases: ['All equal: k = 1.', 'All distinct: k = n and nothing moves.', 'Compare with the last kept value, not a[i − 1], for clarity.'],
    related: ['a2z-move-zeroes', 'a2z-union-sorted', '/t/two-pointers'],
  },
  {
    id: 'a2z-left-rotate-one',
    gist: 'Shift every value one place to the left; the first value moves to the end. Here the program reads n and the values and prints the rotated array.',
    example: '1 2 3 4 5 → 2 3 4 5 1.',
    intuition: 'Save the first value, slide everything else one step left, and put the saved value in the last slot. It is the building block for rotating by d places, which you should not do by repeating this d times.',
    pattern: { name: 'Save, shift, place', signals: ['Rotate by one position'] },
    dryRun: {
      input: '5\n1 2 3 4 5',
      steps: [
        { note: 'Save first = 1.', state: 'tmp 1' },
        { note: 'Shift left.', state: '2 3 4 5 5' },
        { note: 'Place tmp at the end.', state: '2 3 4 5 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy into a new array', idea: 'b[i] = a[(i + 1) % n].', code: java`
int[] b = new int[n]; for (int i = 0; i < n; i++) b[i] = a[(i + 1) % n];`, tc: 'O(n)', sc: 'O(n)', why: 'Extra array.' },
      { level: 'optimal', name: 'In place with one temporary', idea: 'Shift left and drop the saved first value at the end.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int first = a[0];
        for (int i = 1; i < n; i++) a[i - 1] = a[i];
        a[n - 1] = first;` + '\n' + PRINT + '\n' + java`
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each value moves once.', gain: 'Constant extra space.' },
    ],
    edgeCases: ['n = 1 is unchanged.'],
    related: ['a2z-rotate-array', 'a2z-reverse-array', '/t/arrays-hashing'],
  },
  {
    id: 'a2z-rotate-array',
    gist: 'Rotate an array to the right by k steps, in place (the last k values move to the front). Here the program reads n and k (0 ≤ k ≤ 10^9) and the values, and prints the rotated array.',
    example: '1 2 3 4 5 6 7 with k = 3 → 5 6 7 1 2 3 4. Rotating left by d is the same as rotating right by n − d.',
    intuition: 'First reduce k = k mod n, since n rotations bring the array back. Then use the reversal trick: reverse the whole array, which puts the last k values at the front but backwards; then reverse the first k and the remaining n − k to fix each block’s order. Three reversals, O(n) time, O(1) space.',
    pattern: { name: 'Three reversals', signals: ['Rotate in place', 'Swap the order of two blocks'] },
    dryRun: {
      input: '7 3\n1 2 3 4 5 6 7',
      steps: [
        { note: 'Reverse all.', state: '7 6 5 4 3 2 1' },
        { note: 'Reverse first k = 3.', state: '5 6 7 | 4 3 2 1' },
        { note: 'Reverse the rest.', state: '5 6 7 1 2 3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rotate by one, k times', idea: 'Repeat the one-step rotation k mod n times.', code: java`
for (int t = 0; t < k % n; t++) { int last = a[n - 1]; for (int i = n - 1; i > 0; i--) a[i] = a[i - 1]; a[0] = last; }`, tc: 'O(n·k)', sc: 'O(1)', why: 'Up to n² steps.' },
      { level: 'better', name: 'Temporary array', idea: 'b[(i + k) % n] = a[i], then copy back.', code: java`
int[] b = new int[n]; for (int i = 0; i < n; i++) b[(i + k) % n] = a[i]; System.arraycopy(b, 0, a, 0, n);`, tc: 'O(n)', sc: 'O(n)', why: 'Linear but uses a full copy.', gain: 'Linear time.' },
      { level: 'optimal', name: 'Reverse three times', idea: 'Reverse all, then the first k, then the rest.', code: java`
import java.io.*;
import java.util.*;

public class Main {
    static void reverse(int[] a, int l, int r) {
        for (; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long kk = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        int k = (int) (kk % n);
        reverse(a, 0, n - 1);
        reverse(a, 0, k - 1);
        reverse(a, k, n - 1);` + '\n' + PRINT + '\n' + java`
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'Each value is swapped at most twice.', gain: 'No extra array.' },
    ],
    edgeCases: ['k larger than n: use k mod n.', 'k = 0 or k = n: unchanged.', 'For a left rotation by d, use k = n − d mod n.'],
    related: ['a2z-left-rotate-one', 'a2z-reverse-array', '/t/two-pointers'],
    viz: 'reverse',
  },
  {
    id: 'a2z-move-zeroes',
    gist: 'Move every 0 to the end while keeping the other values in their original order, in place. Here the program reads n and the values and prints the result.',
    example: '0 1 0 3 12 → 1 3 12 0 0.',
    intuition: 'Keep a write pointer j for the next spot where a non-zero should go. Scan with i; each time a[i] is non-zero, swap it into position j and advance j. The non-zeros land in order at the front and zeros drift to the back, with each element moved at most once.',
    pattern: { name: 'Write pointer / stable partition', signals: ['Move some values to one end keeping order', 'In place'] },
    dryRun: {
      input: '5\n0 1 0 3 12',
      steps: [
        { note: 'i = 1: swap 1 into j = 0.', state: '1 0 0 3 12, j 1' },
        { note: 'i = 3: swap 3 into j = 1.', state: '1 3 0 0 12, j 2' },
        { note: 'i = 4: swap 12 into j = 2.', state: '1 3 12 0 0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy non-zeros to a temp list', idea: 'Collect non-zeros, write them back, fill zeros.', code: java`
List<Integer> t = new ArrayList<>(); for (int x : a) if (x != 0) t.add(x);
for (int i = 0; i < n; i++) a[i] = i < t.size() ? t.get(i) : 0;`, tc: 'O(n)', sc: 'O(n)', why: 'Extra list.' },
      { level: 'optimal', name: 'Swap into a write pointer', idea: 'Non-zero a[i] swaps with a[j], then j++.', code: HEAD + '\n' + java`
    public static void main(String[] args) throws IOException {` + '\n' + READ + '\n' + java`
        int j = 0;
        for (int i = 0; i < n; i++)
            if (a[i] != 0) { int t = a[i]; a[i] = a[j]; a[j] = t; j++; }` + '\n' + PRINT + '\n' + java`
    }
}`, tc: 'O(n)', sc: 'O(1)', why: 'One pass, in place, order of non-zeros kept.', gain: 'No extra memory.' },
    ],
    edgeCases: ['No zeros: nothing changes.', 'All zeros: nothing changes.', 'Order of non-zeros must stay the same.'],
    related: ['a2z-remove-duplicates-sorted', 'a2z-sort-colors', '/t/two-pointers'],
  },
];
