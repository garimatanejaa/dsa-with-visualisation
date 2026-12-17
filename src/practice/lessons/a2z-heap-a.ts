import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

// n on line 1, values on line 2
const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

// "n k" on line 1, values on line 2
const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

const PRINT_ARR = java`
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < a.length; i++) sb.append(i > 0 ? " " : "").append(a[i]);
        System.out.println(sb);`;

export const A2Z_HEAP_A: Lesson[] = [
  {
    id: 'a2z-heap-implementation',
    gist: 'Build a min heap yourself on an array, without a library priority queue. Here the program reads q operations, one per line: “push x”, “pop” (remove and print the smallest, or -1 if empty), “top” (print the smallest, or -1) and “size”.',
    example: 'push 5, push 2, push 8, top → 2, pop → 2, size → 2, top → 5.',
    intuition: 'A heap is a complete binary tree stored in an array: the children of index i are 2i + 1 and 2i + 2, the parent is (i − 1) / 2. Keep one rule: every parent is at most its children, so the minimum sits at index 0. Push: put the value at the end and swap it up while it beats its parent. Pop: move the last value to the root and swap it down with its smaller child while it is bigger. A max heap is the same with the comparisons flipped.',
    pattern: { name: 'Array-backed binary heap', signals: ['Repeatedly need the smallest (or largest)', 'Inserts mixed with removals'] },
    viz: 'heap',
    dryRun: {
      input: 'push 5, push 2, push 8, pop',
      steps: [
        { note: 'push 5: [5].', state: '[5]' },
        { note: 'push 2: [5, 2], 2 < parent 5, swap → [2, 5]. push 8: [2, 5, 8].', state: '[2, 5, 8]' },
        { note: 'pop: answer 2. Move 8 to the root: [8, 5]. 8 > child 5, swap → [5, 8].', state: '[5, 8]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Unsorted list', idea: 'Push appends; pop scans for the minimum.', code: java`
void push(int x) { list.add(x); }
int pop() { int best = 0; for (int i = 1; i < list.size(); i++) if (list.get(i) < list.get(best)) best = i; return list.remove(best); }`, tc: 'push O(1), pop O(n)', sc: 'O(n)', why: 'Each pop scans everything.' },
      { level: 'better', name: 'Sorted list', idea: 'Insert in sorted place; pop from the front.', code: java`
void push(int x) { int i = Collections.binarySearch(list, x); list.add(i < 0 ? -i - 1 : i, x); }
int pop() { return list.remove(0); }`, tc: 'push O(n), pop O(n) shifts', sc: 'O(n)', why: 'Shifting elements costs O(n).' },
      { level: 'optimal', name: 'Binary heap with sift up and sift down', idea: 'Both operations walk one root-to-leaf path.', code: prog(HEAD, java`
    static int[] h = new int[16];
    static int size = 0;

    static void swap(int i, int j) { int t = h[i]; h[i] = h[j]; h[j] = t; }

    static void push(int x) {
        if (size == h.length) h = Arrays.copyOf(h, size * 2);
        h[size] = x;
        int i = size++;
        while (i > 0 && h[(i - 1) / 2] > h[i]) {     // sift up
            swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    static int pop() {
        int top = h[0];
        h[0] = h[--size];
        int i = 0;
        while (true) {                                // sift down
            int l = 2 * i + 1, r = l + 1, small = i;
            if (l < size && h[l] < h[small]) small = l;
            if (r < size && h[r] < h[small]) small = r;
            if (small == i) break;
            swap(i, small);
            i = small;
        }
        return top;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            switch (st.nextToken()) {
                case "push" -> push(Integer.parseInt(st.nextToken()));
                case "pop" -> out.append(size == 0 ? -1 : pop()).append('\n');
                case "top" -> out.append(size == 0 ? -1 : h[0]).append('\n');
                default -> out.append(size).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'push and pop O(log n), top O(1)', sc: 'O(n)', why: 'The tree is balanced, so a path has log n levels.', gain: 'From O(n) to O(log n) per operation.' },
    ],
    edgeCases: ['Pop or top on an empty heap: -1 here.', 'Grow the array when full.', 'Duplicates are fine: the rule is “at most”, not “less than”.'],
    related: ['a2z-is-min-heap', 'a2z-min-to-max-heap', '/t/heaps'],
  },
  {
    id: 'a2z-is-min-heap',
    gist: 'Decide whether an array, read as a complete binary tree, is a min heap. Here the program reads n (up to 10⁵) and the values and prints YES or NO.',
    example: '10 15 30 40 50 100 40 → YES. 10 15 9 → NO (9 is below its parent 10).',
    intuition: 'The heap rule is local: each parent must be at most each of its children. Only indexes 0 to n/2 − 1 have children, so check those against 2i + 1 and 2i + 2. One violation anywhere means NO.',
    pattern: { name: 'Check the parent–child rule', signals: ['Array as a tree', 'Validate a heap'] },
    viz: 'heap',
    dryRun: {
      input: '10 15 9',
      steps: [
        { note: 'i = 0: children 15 and 9.', state: '' },
        { note: '9 < 10: rule broken.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare with every descendant', idea: 'Each value must be at most everything below it.', code: java`
// walk the subtree of every i: O(n log n) to O(n²)`, tc: 'O(n log n) or worse', sc: 'O(log n)', why: 'Checks far more than needed.' },
      { level: 'optimal', name: 'Check each parent with its two children', idea: 'If every edge is fine, every path is sorted, so the whole tree is.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        boolean ok = true;
        for (int i = 0; 2 * i + 1 < n && ok; i++) {
            if (a[2 * i + 1] < a[i]) ok = false;
            if (2 * i + 2 < n && a[2 * i + 2] < a[i]) ok = false;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each value is compared with its parent once.', gain: 'The rule is transitive, so edges are enough.' },
    ],
    edgeCases: ['n = 1: YES.', 'Equal parent and child: still a heap.', 'Last parent may have only a left child.'],
    related: ['a2z-heap-implementation', 'a2z-min-to-max-heap', '/t/heaps'],
  },
  {
    id: 'a2z-min-to-max-heap',
    gist: 'Turn an array that is a min heap into a max heap. Many max heaps are possible, so this program uses the standard bottom-up build: sift down every parent from index n/2 − 1 to 0, swapping with the larger child (the left one if both children are equal and larger). It reads n (up to 10⁵) and the values, and prints the resulting array.',
    example: '3 5 9 6 8 20 10 12 18 9 → 20 18 10 12 9 9 3 5 6 8.',
    intuition: 'The min heap order is no help, so just build a max heap from scratch. The bottom-up build sifts down each parent, starting from the last one: by the time you reach a node, both its subtrees are already max heaps, so one sift down fixes it. Most nodes are near the bottom and move little, which makes the total O(n), not O(n log n).',
    pattern: { name: 'Bottom-up heapify', signals: ['Build a heap from a whole array at once'] },
    viz: 'heap',
    dryRun: {
      input: '1 2 3',
      steps: [
        { note: 'Last parent is index 0 (n/2 − 1 = 0).', state: '' },
        { note: 'Children 2 and 3: larger is 3, swap → 3 2 1.', state: '3 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort descending', idea: 'A descending array is always a max heap.', code: java`
// sort a in descending order`, tc: 'O(n log n)', sc: 'O(1) to O(n)', why: 'Valid, but sorting does more than a heap needs (and gives a different array here).' },
      { level: 'better', name: 'Insert one by one', idea: 'Push each value into an empty max heap with sift up.', code: java`
for (int i = 1; i < n; i++) siftUp(a, i);   // with max comparisons`, tc: 'O(n log n)', sc: 'O(1)', why: 'Each insert may climb log n levels.' },
      { level: 'optimal', name: 'Sift down from the last parent', idea: 'Bottom-up build in O(n).', code: prog(HEAD, java`
    static void siftDown(int[] a, int i, int n) {
        while (true) {
            int l = 2 * i + 1, r = l + 1, big = i;
            if (l < n && a[l] > a[big]) big = l;
            if (r < n && a[r] > a[big]) big = r;
            if (big == i) return;
            int t = a[i]; a[i] = a[big]; a[big] = t;
            i = big;
        }
    }

    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        for (int i = n / 2 - 1; i >= 0; i--) siftDown(a, i, n);`, PRINT_ARR, java`
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Work per node is its height; the sum of heights is O(n).', gain: 'Linear, versus n log n for inserting one at a time.' },
    ],
    edgeCases: ['n = 1: unchanged.', 'Equal values: the strict > keeps the parent in place.'],
    related: ['a2z-heap-implementation', 'a2z-is-min-heap', '/t/heaps'],
  },
  {
    id: 'a2z-kth-largest-array',
    gist: 'Find the k-th largest value in an unsorted array (counting duplicates, so in 3 3 1 the 2nd largest is 3). Here the program reads “n k” (n up to 10⁵) and the values and prints the answer.',
    example: '3 2 1 5 6 4 with k = 2 → 5. 3 2 3 1 2 4 5 5 6 with k = 4 → 4.',
    intuition: 'You do not need the full order, only one position of it. A min heap of size k keeps the k largest seen so far; its top is the k-th largest. Faster on average: quickselect. Partition around a random pivot into larger, equal and smaller groups, then continue only into the group that holds position k.',
    pattern: { name: 'Top k with a size-k heap, or quickselect', signals: ['k-th largest or smallest', 'No need to sort everything'] },
    viz: 'heap',
    dryRun: {
      input: '3 2 1 5 6 4, k = 2',
      steps: [
        { note: 'Heap of size 2: [3], [2, 3] (size 2).', state: '[2, 3]' },
        { note: '1: smaller than top 2, skip. 5: pop 2, push 5 → [3, 5]. 6: → [5, 6]. 4: skip.', state: '[5, 6]' },
        { note: 'Top is 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort', idea: 'Sort and take index n − k.', code: java`
Arrays.sort(a); return a[n - k];`, tc: 'O(n log n)', sc: 'O(1) to O(n)', why: 'Orders everything.' },
      { level: 'better', name: 'Min heap of size k', idea: 'Push; pop when the heap grows past k.', code: java`
PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : a) { pq.offer(x); if (pq.size() > k) pq.poll(); }
return pq.peek();`, tc: 'O(n log k)', sc: 'O(k)', why: 'Good for streams and small k.' },
      { level: 'optimal', name: 'Quickselect with three-way partition', idea: 'Random pivot; recurse only into the side holding the target.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        Random rnd = new Random(7);
        int lo = 0, hi = n - 1, target = n - k;           // index in ascending order
        while (true) {
            int pivot = a[lo + rnd.nextInt(hi - lo + 1)];
            int lt = lo, i = lo, gt = hi;                  // < pivot | == pivot | > pivot
            while (i <= gt) {
                if (a[i] < pivot) { int t = a[i]; a[i++] = a[lt]; a[lt++] = t; }
                else if (a[i] > pivot) { int t = a[i]; a[i] = a[gt]; a[gt--] = t; }
                else i++;
            }
            if (target < lt) hi = lt - 1;
            else if (target > gt) lo = gt + 1;
            else { System.out.println(pivot); return; }
        }
    }
}`), tc: 'O(n) on average, O(n²) worst case', sc: 'O(1)', why: 'Each round keeps about half of the range on average.', gain: 'Linear on average; the equal group makes many duplicates fast.' },
    ],
    edgeCases: ['k = 1: the maximum. k = n: the minimum.', 'Many duplicates: three-way partition avoids slow rounds.'],
    related: ['a2z-kth-smallest-array', 'a2z-kth-largest-stream', 'a2z-top-k-frequent', '/t/heaps'],
  },
  {
    id: 'a2z-kth-smallest-array',
    gist: 'Find the k-th smallest value in an unsorted array (duplicates count). Here the program reads “n k” (n up to 10⁵) and the values and prints the answer.',
    example: '7 10 4 3 20 15 with k = 3 → 7. 7 10 4 20 15 with k = 4 → 15.',
    intuition: 'Mirror of k-th largest. Keep a max heap holding the k smallest values seen so far: when a new value is smaller than the top, it replaces the top. After the scan, the top is the k-th smallest. This keeps memory at k and works on a stream.',
    pattern: { name: 'Size-k max heap for the k-th smallest', signals: ['k-th smallest', 'k much smaller than n, or values arrive one by one'] },
    viz: 'heap',
    dryRun: {
      input: '7 10 4 3 20 15, k = 3',
      steps: [
        { note: 'First three: max heap {10, 7, 4}, top 10.', state: 'top 10' },
        { note: '3 < 10: replace → {7, 4, 3}, top 7. 20 and 15: not smaller, skip.', state: 'top 7' },
        { note: 'Answer 7.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort', idea: 'Sort and take index k − 1.', code: java`
Arrays.sort(a); return a[k - 1];`, tc: 'O(n log n)', sc: 'O(1) to O(n)', why: 'Orders everything.' },
      { level: 'better', name: 'Min heap of all values', idea: 'Heapify all n, pop k − 1 times.', code: java`
PriorityQueue<Integer> pq = new PriorityQueue<>(); for (int x : a) pq.offer(x);
for (int i = 1; i < k; i++) pq.poll(); return pq.peek();`, tc: 'O(n log n)', sc: 'O(n)', why: 'Stores everything.' },
      { level: 'optimal', name: 'Max heap of size k', idea: 'Keep only the k smallest; the top is the answer.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int x : a) {
            if (pq.size() < k) pq.offer(x);
            else if (x < pq.peek()) { pq.poll(); pq.offer(x); }    // x joins the k smallest
        }
        System.out.println(pq.peek());
    }
}`), tc: 'O(n log k)', sc: 'O(k)', why: 'Each value costs at most one push and one pop on a heap of size k.', gain: 'Memory O(k) and works on a stream; quickselect (see k-th largest) is O(n) on average when the whole array is in memory.' },
    ],
    edgeCases: ['k = 1: the minimum.', 'Duplicates: “x < top” keeps equal values from churning the heap.'],
    related: ['a2z-kth-largest-array', 'a2z-sort-k-sorted', '/t/heaps'],
  },
  {
    id: 'a2z-sort-k-sorted',
    gist: 'Sort an array where every value is at most k places away from where it belongs in sorted order. Here the program reads “n k” (n up to 10⁵) and the values and prints them sorted.',
    example: '6 5 3 2 8 10 9 with k = 3 → 2 3 5 6 8 9 10.',
    intuition: 'The value that belongs at position 0 must be among the first k + 1 values. Keep a min heap of the next k + 1 values; its top is the next value of the sorted order. Pop it into place, push the next unread value, repeat.',
    pattern: { name: 'Sliding heap of k + 1', signals: ['Nearly sorted', 'Each item is at most k from home'] },
    viz: 'heap',
    dryRun: {
      input: '6 5 3 2 8 10 9, k = 3',
      steps: [
        { note: 'Heap of first 4: {6, 5, 3, 2}. Pop 2, push 8.', state: '2' },
        { note: 'Pop 3, push 10. Pop 5, push 9. Pop 6.', state: '2 3 5 6' },
        { note: 'Drain: 8 9 10.', state: '2 3 5 6 8 9 10' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Ordinary sort', idea: 'Ignore k.', code: java`
Arrays.sort(a);`, tc: 'O(n log n)', sc: 'O(1) to O(n)', why: 'Ignores the extra structure.' },
      { level: 'better', name: 'Insertion sort', idea: 'Each value moves at most k steps left.', code: java`
for (int i = 1; i < n; i++) for (int j = i; j > 0 && a[j - 1] > a[j]; j--) { int t = a[j]; a[j] = a[j - 1]; a[j - 1] = t; }`, tc: 'O(n · k)', sc: 'O(1)', why: 'Great for tiny k, slow for big k.' },
      { level: 'optimal', name: 'Min heap of size k + 1', idea: 'The next smallest is always in the window.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        int write = 0;
        for (int i = 0; i < n; i++) {
            pq.offer(a[i]);
            if (pq.size() > k) a[write++] = pq.poll();      // heap holds k + 1 values
        }
        while (!pq.isEmpty()) a[write++] = pq.poll();`, PRINT_ARR, java`
    }
}`), tc: 'O(n log k)', sc: 'O(k)', why: 'Each value goes through a heap of size k + 1 once.', gain: 'Beats n log n when k is small, and beats n·k when k is large.' },
    ],
    edgeCases: ['k = 0: already sorted.', 'k ≥ n: plain heap sort.', 'Writing back into a is safe: write never passes i.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-kth-smallest-array', '/t/heaps'],
  },
  {
    id: 'a2z-merge-k-sorted-lists',
    gist: 'Merge k sorted linked lists into one sorted list. Here the program reads k (up to 10⁴), then k lines, each the list length followed by its values in ascending order (total up to 10⁵ values). It prints the merged values on one line, or -1 if every list is empty.',
    example: '[1 4 5], [1 3 4], [2 6] → 1 1 2 3 4 4 5 6.',
    intuition: 'The next value of the answer is the smallest current head among the k lists. A min heap of the heads gives it in O(log k): pop the smallest node, link it to the result, and push its next node if there is one.',
    pattern: { name: 'K-way merge with a heap of heads', signals: ['Several sorted sources', 'Produce one sorted output'] },
    viz: 'heap',
    dryRun: {
      input: '[1 4 5], [1 3 4], [2 6]',
      steps: [
        { note: 'Heap of heads: 1, 1, 2. Pop 1 (list one), push 4.', state: '1' },
        { note: 'Pop 1 (list two), push 3. Pop 2, push 6. Pop 3, push 4.', state: '1 1 2 3' },
        { note: 'Pop 4, 4, 5, 6.', state: '1 1 2 3 4 4 5 6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect and sort', idea: 'Put every value in an array, sort, rebuild.', code: java`
List<Integer> all = new ArrayList<>(); /* add every value */ Collections.sort(all);`, tc: 'O(N log N)', sc: 'O(N)', why: 'Ignores that each list is already sorted.' },
      { level: 'better', name: 'Merge one list at a time', idea: 'Merge list 1 with 2, then the result with 3, and so on.', code: java`
Node res = null;
for (Node head : lists) res = mergeTwo(res, head);`, tc: 'O(N · k)', sc: 'O(1)', why: 'Early values are copied again in every merge.' },
      { level: 'optimal', name: 'Min heap of list heads', idea: 'Always take the smallest head.', code: prog(HEAD, java`
    static class Node {
        int val; Node next;
        Node(int v) { val = v; }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int k = Integer.parseInt(br.readLine().trim());
        PriorityQueue<Node> pq = new PriorityQueue<>((x, y) -> Integer.compare(x.val, y.val));
        for (int i = 0; i < k; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int len = Integer.parseInt(st.nextToken());
            Node dummy = new Node(0), tail = dummy;
            for (int j = 0; j < len; j++) { tail.next = new Node(Integer.parseInt(st.nextToken())); tail = tail.next; }
            if (dummy.next != null) pq.offer(dummy.next);
        }
        Node dummy = new Node(0), tail = dummy;
        while (!pq.isEmpty()) {
            Node smallest = pq.poll();
            tail.next = smallest;
            tail = smallest;
            if (smallest.next != null) pq.offer(smallest.next);     // that list's next head
        }
        if (dummy.next == null) { System.out.println(-1); return; }
        StringBuilder sb = new StringBuilder();
        for (Node p = dummy.next; p != null; p = p.next) sb.append(p == dummy.next ? "" : " ").append(p.val);
        System.out.println(sb);
    }
}`), tc: 'O(N log k)', sc: 'O(k)', why: 'Each node passes through a heap of at most k nodes.', gain: 'From N·k to N log k. Pairwise divide and conquer merging is the other O(N log k) way.' },
    ],
    edgeCases: ['Empty lists: skip them when filling the heap.', 'All empty: -1 here.', 'Reuse the nodes; no copying is needed.'],
    related: ['a2z-sort-ll', 'a2z-sort-k-sorted', '/t/heaps'],
  },
  {
    id: 'a2z-array-rank',
    gist: 'Replace each value with its rank: 1 for the smallest distinct value, 2 for the next, and so on; equal values share a rank. Here the program reads n (up to 10⁵) and the values and prints the ranks.',
    example: '40 10 20 30 → 4 1 2 3. 100 100 100 → 1 1 1. 37 12 28 9 100 56 80 5 12 → 5 3 4 2 8 6 7 1 3.',
    intuition: 'Rank depends only on how many distinct values are smaller. Sort a copy, walk it, and give each new distinct value the next rank in a map. Then look up each original value.',
    pattern: { name: 'Coordinate compression', signals: ['Replace values by their order', 'Equal values share a label'] },
    dryRun: {
      input: '40 10 20 30',
      steps: [
        { note: 'Sorted copy: 10 20 30 40.', state: '' },
        { note: 'Ranks: 10 → 1, 20 → 2, 30 → 3, 40 → 4.', state: '' },
        { note: 'Map back: 4 1 2 3.', state: '4 1 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count smaller distinct values', idea: 'For each value, count distinct values below it.', code: java`
for (int i = 0; i < n; i++) {
    Set<Integer> smaller = new HashSet<>();
    for (int x : a) if (x < a[i]) smaller.add(x);
    rank[i] = smaller.size() + 1;
}`, tc: 'O(n²)', sc: 'O(n)', why: 'Quadratic.' },
      { level: 'better', name: 'Min heap', idea: 'Pop values in order, increase the rank when the value changes.', code: java`
// heap of (value, index); pop all, rank++ when value differs from the last`, tc: 'O(n log n)', sc: 'O(n)', why: 'Works, heavier than a sort.' },
      { level: 'optimal', name: 'Sort a copy and compress', idea: 'Distinct sorted values get ranks 1, 2, 3, …; binary search them.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] sorted = a.clone();
        Arrays.sort(sorted);
        int m = 0;
        for (int i = 0; i < n; i++) if (i == 0 || sorted[i] != sorted[i - 1]) sorted[m++] = sorted[i];   // distinct
        for (int i = 0; i < n; i++) a[i] = Arrays.binarySearch(sorted, 0, m, a[i]) + 1;`, PRINT_ARR, java`
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort plus n binary searches.', gain: 'No hash map needed.' },
    ],
    edgeCases: ['All equal: every rank is 1.', 'Negative values work the same.'],
    related: ['a2z-kth-smallest-array', '/t/sorting'],
  },
];
