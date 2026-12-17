import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch S. */
export const CO_S: Lesson[] = [
  {
    id: 'lc-maximum-subsequence-score',
    gist: 'Two arrays of length n and a number k. Choose k indices; the score is (sum of nums1 at those indices) × (minimum of nums2 at those indices). Print the largest score. Here the first line holds n and k (up to 10⁵), then nums1, then nums2 (values up to 10⁵).',
    example: 'nums1 1 3 3 2, nums2 2 1 3 4, k 3 → 12.',
    intuition: 'Fix which index supplies the minimum of nums2. Sort indices by nums2 from large to small; when you reach index i, every earlier index has nums2 ≥ nums2[i], so any k of the seen ones (including i) have minimum nums2[i]. You want the k largest nums1 among them: keep a size-k min-heap and its sum.',
    pattern: { name: 'Sort by one key, heap the other', signals: ['Sum of one array times min of another', 'Pick exactly k'] },
    viz: 'heap',
    dryRun: {
      input: 'pairs (nums2, nums1) sorted: (4,2) (3,3) (2,1) (1,3)',
      steps: [
        { note: 'After three: heap {2,3,1}, sum 6, min nums2 2 → 12.', state: '12' },
        { note: 'Add 3, drop 1: sum 8, min nums2 1 → 8.', state: '12' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every k-subset', idea: 'Compute each score.', code: java`
// C(n, k) subsets`, tc: 'Exponential', sc: 'O(k)', why: 'Hopeless.' },
      { level: 'optimal', name: 'Sort by nums2 descending, min-heap of nums1', idea: 'Score at each step uses the current nums2 as the minimum.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) b[i] = ni();
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) idx[i] = i;
        Arrays.sort(idx, (x, y) -> b[y] - b[x]);
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        long sum = 0, best = 0;
        for (int i : idx) {
            pq.add(a[i]); sum += a[i];
            if (pq.size() > k) sum -= pq.poll();
            if (pq.size() == k) best = Math.max(best, sum * b[i]);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort, n heap operations.', gain: 'Tries every possible minimum once.' },
    ],
    edgeCases: ['k = 1: max of a[i] × b[i].', 'k = n: total sum × min of nums2.', 'Scores reach 10¹⁵, so use long.'],
    related: ['a2z-kth-largest-array', 'lc-best-team-with-no-conflicts', 'lc-maximum-spending-after-buying-items'],
  },
  {
    id: 'lc-reverse-string',
    gist: 'Reverse a string in place, using O(1) extra memory. Here the input is one line (up to 10⁵ printable characters, no spaces).',
    example: 'hello → olleh. Hannah → hannaH.',
    intuition: 'Swap the first and last characters, then move both pointers inward until they meet.',
    pattern: { name: 'Two pointers swapping inward', signals: ['In-place reversal', 'Constant extra memory'] },
    viz: 'reverse',
    dryRun: {
      input: 'hello',
      steps: [
        { note: 'Swap h and o: oellh. Swap e and l: olleh.', state: 'olleh' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build a new string backwards', idea: 'Append from the end.', code: java`
StringBuilder r = new StringBuilder(); for (int i = n - 1; i >= 0; i--) r.append(s.charAt(i));`, tc: 'O(n)', sc: 'O(n)', why: 'Not in place.' },
      { level: 'optimal', name: 'Swap from both ends', idea: 'n / 2 swaps.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        char[] c = new BufferedReader(new InputStreamReader(System.in)).readLine().trim().toCharArray();
        for (int i = 0, j = c.length - 1; i < j; i++, j--) { char t = c[i]; c[i] = c[j]; c[j] = t; }
        System.out.println(new String(c));
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Each pair swapped once.', gain: 'In place.' },
    ],
    edgeCases: ['One character.', 'Even and odd lengths.', 'Palindromes come back the same.'],
    related: ['a2z-reverse-array', 'a2z-valid-palindrome', 'lc-valid-palindrome-ii'],
  },
  {
    id: 'lc-throne-inheritance',
    gist: 'A kingdom tracks its family tree. Support “birth parent child”, “death name” and “order”, which prints the living members in inheritance order: the king, then each child’s line in birth order (a pre-order walk of the family tree), skipping the dead. Here the first line holds the king’s name, then q and the operations.',
    example: 'king; birth king andy; birth king bob; birth andy matthew; death bob; order → king andy matthew.',
    intuition: 'The inheritance order is exactly a pre-order traversal of the family tree with children in birth order. Store children lists in a map and dead people in a set; births and deaths are O(1), and an order query walks the tree.',
    pattern: { name: 'Pre-order traversal of an n-ary tree', signals: ['Succession rules', 'Order by generation and birth'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example',
      steps: [
        { note: 'Tree: king → andy → matthew; king → bob.', state: '' },
        { note: 'Pre-order: king andy matthew bob; bob is dead.', state: 'king andy matthew' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Follow the successor rule literally', idea: 'Repeatedly find the next heir from the current person.', code: java`
// Successor(x): first child not yet in the order, else Successor(parent)`, tc: 'O(n²) per order', sc: 'O(n)', why: 'Rescans children lists.' },
      { level: 'optimal', name: 'Children map plus a dead set, iterative pre-order', idea: 'O(n) per order query.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        String king = br.readLine().trim();
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<String, List<String>> kids = new HashMap<>();
        HashSet<String> dead = new HashSet<>();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            if (op.equals("birth")) kids.computeIfAbsent(st.nextToken(), k -> new ArrayList<>()).add(st.nextToken());
            else if (op.equals("death")) dead.add(st.nextToken());
            else {
                ArrayDeque<String> stack = new ArrayDeque<>();
                stack.push(king);
                StringBuilder line = new StringBuilder();
                while (!stack.isEmpty()) {
                    String p = stack.pop();
                    if (!dead.contains(p)) line.append(line.length() > 0 ? " " : "").append(p);
                    List<String> c = kids.get(p);
                    if (c != null) for (int j = c.size() - 1; j >= 0; j--) stack.push(c.get(j));   // eldest on top
                }
                out.append(line).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per birth or death, O(n) per order', sc: 'O(n)', why: 'Each person visited once per order.', gain: 'No recursion depth limit.' },
    ],
    edgeCases: ['The king can die and is then skipped.', 'Dead people still pass the line to their children.', 'Deep family chains: use an explicit stack.'],
    related: ['a2z-preorder', 'lc-design-in-memory-file-system', 'a2z-root-to-node-path'],
  },
  {
    id: 'lc-find-the-length-of-the-longest-common-prefix',
    gist: 'Given two arrays of positive integers, find the longest common prefix (in digits) between any number of the first array and any number of the second. Print its length, or 0 if none. Here the first line holds n and m (up to 5·10⁴), then arr1, then arr2 (values up to 10⁸).',
    example: 'arr1 1 10 100, arr2 1000 → 3. arr1 1 2 3, arr2 4 4 4 → 0.',
    intuition: 'Every prefix of a number is that number with digits chopped off the right: x, x / 10, x / 100, …. Put every prefix of every arr1 number in a hash set. For each arr2 number, chop digits until it is in the set; its digit count then is a candidate.',
    pattern: { name: 'All prefixes in a set (a numeric trie)', signals: ['Longest common prefix across two groups', 'Numbers with few digits'] },
    dryRun: {
      input: 'arr1 1 10 100, arr2 1000',
      steps: [
        { note: 'Prefixes {1, 10, 100}.', state: '' },
        { note: '1000 no, 100 yes: 3 digits.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Compare every pair', idea: 'Compare digit strings.', code: java`
for (int x : a) for (int y : b) best = Math.max(best, lcp(x, y));`, tc: 'O(n · m · 9)', sc: 'O(1)', why: '2.5·10⁹ pairs.' },
      { level: 'optimal', name: 'Prefix set', idea: 'At most 9 prefixes per number.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        HashSet<Integer> pre = new HashSet<>();
        for (int i = 0; i < n; i++) for (int x = ni(); x > 0; x /= 10) pre.add(x);
        int best = 0;
        for (int i = 0; i < m; i++) {
            int y = ni();
            while (y > 0 && !pre.contains(y)) y /= 10;
            if (y > 0) best = Math.max(best, Integer.toString(y).length());
        }
        System.out.println(best);
    }
}`), tc: 'O((n + m) · 9)', sc: 'O(9n)', why: 'Constant work per number.', gain: 'Linear.' },
    ],
    edgeCases: ['No shared first digit: 0.', 'A number equal in both arrays: its full length.', 'Different lengths share only the shorter prefix.'],
    related: ['a2z-longest-common-prefix', 'a2z-trie', 'lc-shortest-word-distance-ii'],
  },
  {
    id: 'lc-meeting-scheduler',
    gist: 'Two people each have free time slots [start, end) (a person’s own slots never overlap). Print the earliest time slot “start start+duration” that fits inside a free slot of both, or an empty line if none. Here the first line holds the two slot counts and the duration, then the first person’s slots, then the second’s, one “start end” per line (values up to 10⁹).',
    example: 'slots1 [10,50] [60,120] [140,210], slots2 [0,15] [60,70], duration 8 → 60 68.',
    intuition: 'Sort both lists by start and merge with two pointers. The overlap of the current two slots is [max start, min end]; if it is at least the duration, that is the earliest answer. Otherwise drop the slot that ends first, since it cannot overlap anything later.',
    pattern: { name: 'Two-pointer interval intersection', signals: ['Two sorted interval lists', 'Earliest common window'] },
    viz: 'intervals',
    dryRun: {
      input: 'the example',
      steps: [
        { note: '[10,50] ∩ [0,15] = [10,15], length 5 < 8. Drop [0,15].', state: '' },
        { note: '[10,50] ∩ [60,70] is empty. Drop [10,50]. [60,120] ∩ [60,70] = [60,70], length 10.', state: '60 68' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair of slots', idea: 'Check all overlaps, keep the earliest.', code: java`
for (int[] x : s1) for (int[] y : s2) { /* overlap */ }`, tc: 'O(n · m)', sc: 'O(1)', why: '10⁸ pairs.' },
      { level: 'optimal', name: 'Sort and merge', idea: 'Advance the slot that ends first.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long d = ni();
        long[][] a = new long[n][2], b = new long[m][2];
        for (long[] s : a) { s[0] = ni(); s[1] = ni(); }
        for (long[] s : b) { s[0] = ni(); s[1] = ni(); }
        Comparator<long[]> byStart = (x, y) -> Long.compare(x[0], y[0]);
        Arrays.sort(a, byStart); Arrays.sort(b, byStart);
        int i = 0, j = 0;
        String ans = "";
        while (i < n && j < m) {
            long lo = Math.max(a[i][0], b[j][0]), hi = Math.min(a[i][1], b[j][1]);
            if (hi - lo >= d) { ans = lo + " " + (lo + d); break; }
            if (a[i][1] < b[j][1]) i++; else j++;
        }
        System.out.println(ans);
    }
}`), tc: 'O(n log n + m log m)', sc: 'O(1) extra', why: 'Sorting dominates.', gain: 'Linear merge.' },
    ],
    edgeCases: ['Slots touching at one point give length 0.', 'Unsorted input must be sorted first.', 'Exactly the duration fits.'],
    related: ['a2z-merge-intervals', 'lc-employee-free-time', 'a2z-n-meetings'],
  },
  {
    id: 'lc-step-by-step-directions-from-a-binary-tree-node-to-another',
    gist: 'A binary tree has n nodes valued 1 to n. Print the shortest directions from the node startValue to destValue: L (to left child), R (to right child) and U (to parent). Here the first line is the tree in level order with null for missing children, and the second holds startValue and destValue (different).',
    example: '5 1 2 3 null 6 4, from 3 to 6 → UURL.',
    intuition: 'Find the root-to-node path (as L/R letters) for both nodes. Strip their shared prefix; that is the path down to the lowest common ancestor. Then go up once for every remaining letter of the start path, and follow the rest of the destination path.',
    pattern: { name: 'Root paths, then cut at the LCA', signals: ['Path between two tree nodes', 'Directions as letters'] },
    viz: 'traversal',
    dryRun: {
      input: '3 → 6',
      steps: [
        { note: 'Root to 3: LL. Root to 6: RL.', state: '' },
        { note: 'No shared prefix: UU then RL.', state: 'UURL' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS on the tree as a graph', idea: 'Add parent edges and BFS, recording directions.', code: java`
// adjacency with labels L, R, U`, tc: 'O(n)', sc: 'O(n)', why: 'Works, with more bookkeeping.' },
      { level: 'optimal', name: 'Two root paths and a common prefix', idea: 'Iterative DFS records parents and sides.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in), 1 << 16);
        String[] t = br.readLine().trim().split("\\s+");
        StringTokenizer st = new StringTokenizer(br.readLine());
        int s = Integer.parseInt(st.nextToken()), d = Integer.parseInt(st.nextToken());
        int n = 0;
        for (String x : t) if (!x.equals("null")) n++;
        int[] par = new int[n + 1];
        char[] side = new char[n + 1];
        int[] q = new int[n];
        int h = 0, tl = 0, idx = 1;
        int root = Integer.parseInt(t[0]);
        q[tl++] = root;
        while (h < tl && idx < t.length) {                    // level order: record parent and side
            int u = q[h++];
            for (char c : new char[]{'L', 'R'}) {
                if (idx < t.length && !t[idx].equals("null")) { int v = Integer.parseInt(t[idx]); par[v] = u; side[v] = c; q[tl++] = v; }
                idx++;
            }
        }
        String ps = pathTo(s, root, par, side), pd = pathTo(d, root, par, side);
        int k = 0;
        while (k < ps.length() && k < pd.length() && ps.charAt(k) == pd.charAt(k)) k++;
        System.out.println("U".repeat(ps.length() - k) + pd.substring(k));
    }

    static String pathTo(int v, int root, int[] par, char[] side) {
        StringBuilder sb = new StringBuilder();
        for (; v != root; v = par[v]) sb.append(side[v]);
        return sb.reverse().toString();
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two walks up the tree.', gain: 'No graph rebuilding.' },
    ],
    edgeCases: ['One node is an ancestor of the other: only U or only L/R.', 'The root as start: no U.', 'Deep trees: avoid recursion.'],
    related: ['a2z-lca-bt', 'a2z-root-to-node-path', 'lc-lowest-common-ancestor-of-a-binary-tree-iii'],
  },
  {
    id: 'lc-smallest-range-ii',
    gist: 'Add either +k or −k to every number (each chooses independently). Print the smallest possible max − min. Here the first line holds n and k (n up to 10⁴, k up to 10⁴), then the numbers (up to 10⁴).',
    example: '1, k 0 → 0. 0 10, k 2 → 6. 1 3 6, k 3 → 3.',
    intuition: 'After sorting, there is an optimal answer where some prefix gets +k and the rest −k (raising small numbers and lowering big ones never hurts). For the split after index i, the max is max(a[i] + k, a[n−1] − k) and the min is min(a[0] + k, a[i+1] − k). Try every split, and also the case where all move the same way.',
    pattern: { name: 'Sort, then try every split point', signals: ['Each element gets one of two shifts', 'Minimise max − min'] },
    dryRun: {
      input: '1 3 6, k 3',
      steps: [
        { note: 'No split: 5.', state: '' },
        { note: 'Split after 3: values 4 6 3 → 6 − 3 = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All 2ⁿ sign choices', idea: 'Evaluate each.', code: java`
// 2^n masks`, tc: 'O(2ⁿ · n)', sc: 'O(1)', why: 'Exponential.' },
      { level: 'optimal', name: 'Sorted prefix +k, suffix −k', idea: 'n − 1 splits.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        int best = a[n - 1] - a[0];                       // everyone moves the same way
        for (int i = 0; i + 1 < n; i++) {
            int hi = Math.max(a[i] + k, a[n - 1] - k);
            int lo = Math.min(a[0] + k, a[i + 1] - k);
            best = Math.min(best, hi - lo);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n)', sc: 'O(1) extra', why: 'Sort plus one scan.', gain: 'Linear after sorting.' },
    ],
    edgeCases: ['n = 1: 0.', 'k = 0: the original range.', 'Large k: shifting all the same way can be best.'],
    related: ['lc-minimize-deviation-in-array', 'a2z-aggressive-cows', 'lc-maximum-tastiness-of-candy-basket'],
  },
  {
    id: 'lc-removing-minimum-number-of-magic-beans',
    gist: 'Bags hold some beans. Remove beans (possibly emptying bags) so that every bag that is not empty has the same number of beans. Print the fewest beans removed. Here the first line holds n (up to 10⁵) and the second the bean counts (up to 10⁵).',
    example: '4 1 6 5 → 4. 2 10 3 2 → 7.',
    intuition: 'Pick the final level as one of the bag sizes, say the i-th smallest. Bags smaller than it must be emptied, bags at least as big are trimmed down to it, so you keep a[i] × (n − i) beans. Keep the most, remove total − kept.',
    pattern: { name: 'Sort, then try each value as the target level', signals: ['Equalise by only removing', 'Emptying is allowed'] },
    dryRun: {
      input: 'sorted 1 4 5 6',
      steps: [
        { note: 'Keep 1·4 = 4, 4·3 = 12, 5·2 = 10, 6·1 = 6.', state: '' },
        { note: 'Total 16 − 12 = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try each level, count removals', idea: 'For each candidate level scan all bags.', code: java`
for (int lv : a) { long r = 0; for (int x : a) r += x < lv ? x : x - lv; best = Math.min(best, r); }`, tc: 'O(n²)', sc: 'O(1)', why: '10¹⁰ steps.' },
      { level: 'optimal', name: 'Sorted keep = a[i] × (n − i)', idea: 'One pass after sorting.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); total += a[i]; }
        Arrays.sort(a);
        long keep = 0;
        for (int i = 0; i < n; i++) keep = Math.max(keep, a[i] * (n - i));
        System.out.println(total - keep);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sort plus one scan.', gain: 'No rescanning.' },
    ],
    edgeCases: ['All equal: 0.', 'One bag: 0.', 'Totals reach 10¹⁰, so use long.'],
    related: ['lc-minimum-cost-to-move-chips-to-the-same-position', 'a2z-assign-cookies', 'lc-smallest-range-ii'],
  },
];
