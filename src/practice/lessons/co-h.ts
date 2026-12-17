import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch H. */
export const CO_H: Lesson[] = [
  {
    id: 'lc-nested-list-weight-sum',
    gist: 'A nested list holds integers and other lists. Each integer counts value × depth, where the outer list is depth 1. Return the total. Here the input is one line such as [[1,1],2,[1,1]] (up to 10⁴ characters, values −100 to 100).',
    example: '[[1,1],2,[1,1]] → 10. [1,[4,[6]]] → 27.',
    intuition: 'You only need to know the depth at each number. Scan the characters: “[” goes one level deeper, “]” comes back up, and each number you read adds value × current depth. No tree has to be built.',
    pattern: { name: 'Depth counter while parsing', signals: ['Nested brackets', 'Weight by depth'] },
    dryRun: {
      input: '[1,[4,[6]]]',
      steps: [
        { note: '1 at depth 1: 1.', state: '1' },
        { note: '4 at depth 2: 8.', state: '9' },
        { note: '6 at depth 3: 18.', state: '27' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Build the tree, then DFS', idea: 'Parse into nested objects and recurse with depth.', code: java`
int dfs(List<Object> list, int d) { int s = 0; for (Object o : list) s += o instanceof Integer x ? x * d : dfs((List<Object>) o, d + 1); return s; }`, tc: 'O(n)', sc: 'O(n)', why: 'Correct, with an extra structure.' },
      { level: 'optimal', name: 'Single scan with a depth counter', idea: 'Add value × depth as numbers appear.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        long total = 0;
        int depth = 0, i = 0;
        while (i < s.length()) {
            char c = s.charAt(i);
            if (c == '[') { depth++; i++; }
            else if (c == ']') { depth--; i++; }
            else if (c == '-' || Character.isDigit(c)) {
                int sign = 1;
                if (c == '-') { sign = -1; i++; }
                int v = 0;
                while (i < s.length() && Character.isDigit(s.charAt(i))) v = v * 10 + (s.charAt(i++) - '0');
                total += (long) sign * v * depth;
            } else i++;                                    // commas
        }
        System.out.println(total);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass over the text.', gain: 'No tree in memory.' },
    ],
    edgeCases: ['Empty inner lists add nothing.', 'Negative numbers.', 'The outer brackets count as depth 1.'],
    related: ['a2z-valid-parentheses', 'lc-decode-string', 'lc-nested-list-weight-sum-ii'],
  },
  {
    id: 'lc-power-grid-maintenance',
    gist: 'There are c power stations, numbered 1..c, joined into grids by cables. All start online. A query “1 x” asks for a check: if x is online it answers x, otherwise the smallest online station in x’s grid, or −1. A query “2 x” takes x offline (cables stay, so grids never change). Here the first line holds c, the number of cables m and the number of queries q (each up to 10⁵), then m lines “a b”, then q lines “type x”. Print the answer to each type-1 query.',
    example: 'c 5, cables 1-2 2-3 3-4 4-5, queries: 1 3 → 3, 2 1, 1 1 → 2, 2 2, 1 2 → 3.',
    intuition: 'Grids never change, so find them once with union-find. For each grid keep its online stations in a sorted set; going offline removes a station, and a check either returns x or the set’s smallest element.',
    pattern: { name: 'Static components plus a sorted set each', signals: ['Groups fixed in advance', 'Smallest remaining item per group'] },
    dryRun: {
      input: 'one grid {1..5}',
      steps: [
        { note: '1 3: station 3 is online.', state: '3' },
        { note: '2 1 removes 1; 1 1: smallest online is 2.', state: '2' },
        { note: '2 2 removes 2; 1 2: smallest online is 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'BFS on every check', idea: 'Search the grid for the smallest online station.', code: java`
// BFS from x over cables, track the smallest online id`, tc: 'O(q · (c + m))', sc: 'O(c + m)', why: 'Each check can scan everything.' },
      { level: 'optimal', name: 'DSU, then a TreeSet per grid', idea: 'Remove on offline, read first() on a check.', code: prog(HEAD, READ, java`
    static int[] parent;
    static int find(int x) { while (parent[x] != x) x = parent[x] = parent[parent[x]]; return x; }

    public static void main(String[] args) throws IOException {
        int c = ni(), m = ni(), q = ni();
        parent = new int[c + 1];
        for (int i = 1; i <= c; i++) parent[i] = i;
        for (int i = 0; i < m; i++) { int a = find(ni()), b = find(ni()); if (a != b) parent[a] = b; }
        Map<Integer, TreeSet<Integer>> online = new HashMap<>();
        for (int i = 1; i <= c; i++) online.computeIfAbsent(find(i), k -> new TreeSet<>()).add(i);
        boolean[] off = new boolean[c + 1];
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            int type = ni(), x = ni();
            TreeSet<Integer> set = online.get(find(x));
            if (type == 2) { off[x] = true; set.remove(x); }
            else if (!off[x]) out.append(x).append('\n');
            else out.append(set.isEmpty() ? -1 : set.first()).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O((m + c) α + q log c)', sc: 'O(c)', why: 'Each query is one tree operation.', gain: 'No graph search per query.' },
    ],
    edgeCases: ['Taking an offline station offline again does nothing.', 'A lonely station going offline: −1.', 'Offline stations still connect their grid.'],
    related: ['a2z-disjoint-set', 'a2z-number-of-provinces', 'lc-smallest-string-with-swaps'],
  },
  {
    id: 'lc-simple-bank-system',
    gist: 'Accounts 1..n start with given balances. Handle “transfer a b m”, “deposit a m” and “withdraw a m”, printing true if the operation is valid (accounts exist and there is enough money) and false otherwise. Here the first line holds n, the second the balances (up to 10¹²), the third q (up to 10⁴), then the operations.',
    example: 'balances 10 100 20 50 30: withdraw 3 10 → true, transfer 5 1 20 → true, deposit 5 20 → true, transfer 3 4 15 → false, withdraw 10 50 → false.',
    intuition: 'This is mostly about validating input. Check the account numbers are in range first, then the balance, and only then change anything. A transfer must check both accounts before moving money.',
    pattern: { name: 'Validate, then mutate', signals: ['Design with simple state', 'Reject bad operations cleanly'] },
    dryRun: {
      input: 'transfer 3 4 15 with account 3 at 10',
      steps: [
        { note: 'Both accounts exist, but 10 < 15.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Array of longs with checks', idea: 'Each operation is O(1).', code: prog(HEAD, java`
    static long[] bal;
    static boolean ok(int a) { return a >= 1 && a < bal.length; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        bal = new long[n + 1];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 1; i <= n; i++) bal[i] = Long.parseLong(st.nextToken());
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            boolean res;
            if (op.equals("transfer")) {
                int a = Integer.parseInt(st.nextToken()), b = Integer.parseInt(st.nextToken());
                long m = Long.parseLong(st.nextToken());
                res = ok(a) && ok(b) && bal[a] >= m;
                if (res) { bal[a] -= m; bal[b] += m; }
            } else {
                int a = Integer.parseInt(st.nextToken());
                long m = Long.parseLong(st.nextToken());
                if (op.equals("deposit")) { res = ok(a); if (res) bal[a] += m; }
                else { res = ok(a) && bal[a] >= m; if (res) bal[a] -= m; }
            }
            out.append(res).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(1) per operation', sc: 'O(n)', why: 'Direct array access.', gain: 'Nothing to optimise beyond getting the checks right.' },
    ],
    edgeCases: ['Account 0 or above n: false.', 'Transfer to the same account is valid if the balance covers it.', 'Balances need long.'],
    related: ['lc-design-hit-counter', 'lc-snapshot-array', 'lc-time-based-key-value-store'],
  },
  {
    id: 'lc-find-the-original-array-of-prefix-xor',
    gist: 'You are given pref, where pref[i] = arr[0] ^ arr[1] ^ … ^ arr[i]. Recover arr. Here the first line holds n (up to 10⁵) and the second pref (values up to 10⁶).',
    example: '5 2 0 3 1 → 5 7 2 3 2.',
    intuition: 'pref[i] = pref[i − 1] ^ arr[i], and XOR undoes itself, so arr[i] = pref[i] ^ pref[i − 1]. It is the XOR version of getting values back from prefix sums by subtracting neighbours.',
    pattern: { name: 'Undo a prefix with its inverse', signals: ['Prefix XOR given', 'XOR is its own inverse'] },
    dryRun: {
      input: '5 2 0 3 1',
      steps: [
        { note: 'arr[0] = 5, arr[1] = 2 ^ 5 = 7.', state: '5 7' },
        { note: '0 ^ 2 = 2, 3 ^ 0 = 3, 1 ^ 3 = 2.', state: '5 7 2 3 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'XOR the prefix each time', idea: 'arr[i] = pref[i] ^ (arr[0] ^ … ^ arr[i − 1]) recomputed.', code: java`
int x = 0; for (int k = 0; k < i; k++) x ^= arr[k]; arr[i] = pref[i] ^ x;`, tc: 'O(n²)', sc: 'O(n)', why: 'Recomputes what pref[i − 1] already is.' },
      { level: 'optimal', name: 'Neighbour XOR', idea: 'One pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        StringBuilder out = new StringBuilder();
        int prev = 0;
        for (int i = 0; i < n; i++) {
            int p = ni();
            out.append(p ^ prev).append(i + 1 < n ? ' ' : '\n');
            prev = p;
        }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'Each value uses only its neighbour.', gain: 'Linear.' },
    ],
    edgeCases: ['n = 1: arr equals pref.', 'Zeros in pref.', 'Equal neighbours give 0.'],
    related: ['a2z-subarray-xor-k', 'lc-count-vowel-strings-in-ranges', 'a2z-single-number'],
  },
  {
    id: 'lc-find-the-width-of-columns-of-a-grid',
    gist: 'For each column of an integer grid, its width is the length of its longest number when written out (a minus sign counts). Return every column’s width. Here the first line holds m and n (up to 100), then m rows (values −10⁹ to 10⁹).',
    example: '[[1],[22],[333]] → 3. [[−15,1,3],[15,7,12],[5,6,−2]] → 3 1 2.',
    intuition: 'Go column by column and keep the longest written length. The length of x is its digit count plus one for a minus sign; 0 has one digit.',
    pattern: { name: 'Column-wise maximum', signals: ['Scan a grid by column', 'String length of numbers'] },
    dryRun: {
      input: 'column 0: −15, 15, 5',
      steps: [
        { note: 'Lengths 3, 2, 1.', state: '3' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Compute lengths directly', idea: 'Count digits without building strings.', code: prog(HEAD, READ, java`
    static int len(int x) {
        if (x == 0) return 1;
        int l = x < 0 ? 1 : 0;
        long v = Math.abs((long) x);
        while (v > 0) { l++; v /= 10; }
        return l;
    }

    public static void main(String[] args) throws IOException {
        int m = ni(), n = ni();
        int[] w = new int[n];
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) w[j] = Math.max(w[j], len(ni()));
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < n; j++) out.append(w[j]).append(j + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(m · n · 10)', sc: 'O(n)', why: 'One look at each cell.', gain: 'String.valueOf(x).length() would also do; this avoids building strings.' },
    ],
    edgeCases: ['0 has length 1.', '−10⁹ has length 11.', 'Use a long for abs to be safe with the smallest int.'],
    related: ['a2z-count-digits', 'a2z-search-2d-matrix', 'lc-rotating-the-box'],
  },
  {
    id: 'lc-restore-ip-addresses',
    gist: 'Insert three dots into a digit string to make every valid IPv4 address: four parts, each 0 to 255, with no leading zeros (except 0 itself). Here the input is the digit string (length up to 20). Print the addresses in sorted order, one per line, or nothing if there are none.',
    example: '25525511135 → 255.255.11.135 and 255.255.111.35. 0000 → 0.0.0.0.',
    intuition: 'Each part has 1 to 3 digits, so there are at most 3⁴ = 81 ways to cut. Backtrack: take 1, 2 or 3 digits for the next part if they form a valid number, and prune when the remaining digits cannot fill the remaining parts (fewer than 1 or more than 3 each).',
    pattern: { name: 'Backtracking with length pruning', signals: ['Split a string into a fixed number of valid pieces', 'Small branching factor'] },
    viz: 'subsets',
    dryRun: {
      input: '0000',
      steps: [
        { note: 'A part starting with 0 must be just “0”.', state: '' },
        { note: 'Only 0.0.0.0 fits.', state: '0.0.0.0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all dot positions', idea: 'Three nested loops over cut points, then validate.', code: java`
for (int a = 1; a < n; a++) for (int b = a + 1; b < n; b++) for (int c = b + 1; c < n; c++) /* check four parts */`, tc: 'O(n³)', sc: 'O(1)', why: 'Fine, but most cuts make parts longer than 3.' },
      { level: 'optimal', name: 'Backtrack with pruning', idea: 'At most 81 leaves.', code: prog(HEAD, java`
    static String s;
    static List<String> res = new ArrayList<>();

    static void go(int i, int part, String cur) {
        int left = s.length() - i;
        if (part == 4) { if (left == 0) res.add(cur.substring(1)); return; }
        if (left < 4 - part || left > 3 * (4 - part)) return;    // cannot fill the rest
        for (int len = 1; len <= 3 && i + len <= s.length(); len++) {
            String p = s.substring(i, i + len);
            if (p.length() > 1 && p.charAt(0) == '0') break;      // no leading zeros
            if (Integer.parseInt(p) > 255) break;
            go(i + len, part + 1, cur + "." + p);
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        s = br.readLine().trim();
        go(0, 0, "");
        Collections.sort(res);
        StringBuilder out = new StringBuilder();
        for (String r : res) out.append(r).append('\n');
        System.out.print(out);
    }
}`), tc: 'O(3⁴)', sc: 'O(1) besides the output', why: 'The pruning keeps the search tiny.', gain: 'Skips impossible splits early.' },
    ],
    edgeCases: ['Length below 4 or above 12: no answers.', '“010” as a part is invalid.', '256 is too large.'],
    related: ['a2z-palindrome-partitioning', 'a2z-subsets', 'lc-permutations'],
  },
  {
    id: 'lc-last-stone-weight',
    gist: 'Repeatedly smash the two heaviest stones: equal weights both vanish, otherwise the lighter vanishes and the heavier loses the lighter’s weight. Print the last stone’s weight, or 0 if none is left. Here the first line holds n (up to 30) and the second the weights (up to 1000).',
    example: '2 7 4 1 8 1 → 1.',
    intuition: 'You always need the two largest, so keep the stones in a max-heap. Pop two, push back the difference if it is not zero, and stop when at most one stone remains.',
    pattern: { name: 'Max-heap simulation', signals: ['Repeatedly take the largest', 'Push back a result'] },
    viz: 'heap',
    dryRun: {
      input: '2 7 4 1 8 1',
      steps: [
        { note: '8 and 7 → 1. Heap 4 2 1 1 1.', state: '' },
        { note: '4 and 2 → 2; 2 and 1 → 1; 1 and 1 → 0.', state: '1 left' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort every round', idea: 'Sort, smash the last two, repeat.', code: java`
while (list.size() > 1) { Collections.sort(list); /* smash the last two */ }`, tc: 'O(n² log n)', sc: 'O(n)', why: 'Re-sorts each time.' },
      { level: 'optimal', name: 'Priority queue', idea: 'Each smash is O(log n).', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int i = 0; i < n; i++) pq.add(ni());
        while (pq.size() > 1) {
            int y = pq.poll(), x = pq.poll();
            if (y != x) pq.add(y - x);
        }
        System.out.println(pq.isEmpty() ? 0 : pq.peek());
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'At most n − 1 smashes.', gain: 'No re-sorting.' },
    ],
    edgeCases: ['One stone: its weight.', 'All stones equal with an even count: 0.', 'Counting sort over weights also works since they are at most 1000.'],
    related: ['a2z-kth-largest-array', 'lc-k-closest-points-to-origin', 'a2z-kth-largest-stream'],
  },
  {
    id: 'lc-can-place-flowers',
    gist: 'A flowerbed is a row of 0 (empty) and 1 (planted), and no two flowers may be next to each other. Can you plant k more flowers? Here the first line holds n and k (n up to 2·10⁴), the second the bed. Print true or false.',
    example: '1 0 0 0 1, k 1 → true. Same bed, k 2 → false.',
    intuition: 'Plant greedily from the left: an empty spot whose neighbours are empty (or off the edge) should be used right away. Planting earlier never blocks more than waiting would, so the greedy count is the maximum.',
    pattern: { name: 'Greedy left to right', signals: ['Place items with spacing rules', 'Earliest choice is safe'] },
    dryRun: {
      input: '1 0 0 0 1',
      steps: [
        { note: 'Index 2 has empty neighbours: plant.', state: 'count 1' },
        { note: 'Nothing else fits.', state: 'k 1 → true, k 2 → false' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset of empty spots', idea: 'Check spacing for each choice.', code: java`
// 2^(empty spots) subsets`, tc: 'Exponential', sc: 'O(n)', why: 'Unnecessary.' },
      { level: 'optimal', name: 'Greedy count', idea: 'Plant whenever allowed; stop early at k.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] bed = new int[n];
        for (int i = 0; i < n; i++) bed[i] = ni();
        int count = 0;
        for (int i = 0; i < n && count < k; i++) {
            boolean leftFree = i == 0 || bed[i - 1] == 0, rightFree = i == n - 1 || bed[i + 1] == 0;
            if (bed[i] == 0 && leftFree && rightFree) { bed[i] = 1; count++; }
        }
        System.out.println(count >= k);
    }
}`), tc: 'O(n)', sc: 'O(1) extra', why: 'One pass.', gain: 'Greedy is provably optimal here.' },
    ],
    edgeCases: ['k = 0: always true.', 'n = 1 with an empty spot fits one flower.', 'The edges count as empty neighbours.'],
    related: ['a2z-assign-cookies', 'lc-gas-station', 'lc-minimum-number-of-taps-to-open-to-water-a-garden'],
  },
];
