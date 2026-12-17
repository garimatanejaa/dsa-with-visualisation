import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch Z. */
export const CO_Z: Lesson[] = [
  {
    id: 'lc-time-needed-to-inform-all-employees',
    gist: 'A company is a tree of n employees with one head. Each manager takes a fixed time to pass news to all their direct reports. Print how long until everyone has heard. Here the first line holds n and the head (n up to 10⁵), the second each employee’s manager (−1 for the head), and the third each employee’s inform time.',
    example: 'One employee → 0. Head 2 with five reports and inform time 1 → 1.',
    intuition: 'News reaches an employee after the sum of inform times along the chain from the head down to them. The answer is the longest such chain sum. Build the list of reports for each manager and walk down from the head, carrying the time so far.',
    pattern: { name: 'Longest weighted root-to-node path', signals: ['Tree given as a parent array', 'Total time is the slowest branch'] },
    viz: 'traversal',
    dryRun: {
      input: 'n 4, head 0, managers −1 0 0 1, times 2 3 0 0',
      steps: [
        { note: 'Head 0 tells 1 and 2 after 2 minutes.', state: 'time(1)=2, time(2)=2' },
        { note: 'Employee 1 tells 3 after 3 more minutes.', state: 'time(3)=5' },
        { note: 'The slowest is 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Climb from every employee', idea: 'For each employee, add up inform times of every manager above them.', code: java`
for (int i = 0; i < n; i++) { int t = 0, m = manager[i]; while (m != -1) { t += inform[m]; m = manager[m]; } best = Math.max(best, t); }`, tc: 'O(n²) for a long chain', sc: 'O(1)', why: 'A chain of 10⁵ makes this 10¹⁰ steps.' },
      { level: 'better', name: 'Climb with memo', idea: 'Store each employee’s time once found, so a climb stops at the first known manager.', code: java`
// time[i] = time[manager[i]] + inform[manager[i]], computed with a memo
`, tc: 'O(n)', sc: 'O(n)', why: 'Each employee is solved once, but recursion can be 10⁵ deep.', gain: 'Linear work, but deep recursion.' },
      { level: 'optimal', name: 'Walk down from the head with a stack', idea: 'Build report lists, then push (employee, time) pairs from the head.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), head = ni();
        int[] manager = new int[n], inform = new int[n];
        for (int i = 0; i < n; i++) manager[i] = ni();
        for (int i = 0; i < n; i++) inform[i] = ni();
        int[] cnt = new int[n + 1];
        for (int i = 0; i < n; i++) if (manager[i] >= 0) cnt[manager[i] + 1]++;
        for (int i = 0; i < n; i++) cnt[i + 1] += cnt[i];
        int[] kids = new int[n], pos = cnt.clone();
        for (int i = 0; i < n; i++) if (manager[i] >= 0) kids[pos[manager[i]]++] = i;
        int[] stack = new int[n], time = new int[n];
        int top = 0, best = 0;
        stack[top++] = head;
        while (top > 0) {
            int u = stack[--top];
            best = Math.max(best, time[u]);
            for (int k = cnt[u]; k < cnt[u + 1]; k++) {
                int v = kids[k];
                time[v] = time[u] + inform[u];
                stack[top++] = v;
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Every employee is pushed once, with no recursion.', gain: 'Linear and safe on a long chain.' },
    ],
    edgeCases: ['A single employee: 0.', 'A long chain is the worst case for recursion.', 'Leaves have inform time 0, so they add nothing.'],
    related: ['a2z-max-depth', 'a2z-burn-tree', 'lc-minimum-time-to-collect-all-apples-in-a-tree'],
  },
  {
    id: 'lc-the-earliest-moment-when-everyone-become-friends',
    gist: 'n people and m logs “t a b”, meaning a and b became friends at time t. Friendship spreads through friends of friends. Print the earliest time when everyone is connected, or −1. Here the first line holds n and m (both up to 10⁵), then one log per line.',
    example: 'n 4, logs (0: 2 0), (1: 0 1), (3: 3 0) → 3. Missing the last log → −1.',
    intuition: 'Sort the logs by time and join groups as you go. Keep a count of groups: it starts at n and drops by one each time two different groups merge. The moment it reaches 1, that log’s time is the answer.',
    pattern: { name: 'Union-find over sorted events', signals: ['When does everything become connected', 'Edges arrive over time'] },
    viz: 'graph',
    dryRun: {
      input: 'n 4, logs (2: 1 2), (0: 2 0), (1: 0 1), (3: 3 0)',
      steps: [
        { note: 'Sorted: t0 joins 2 and 0. Groups 3.', state: '3' },
        { note: 't1 joins 0 and 1. Groups 2.', state: '2' },
        { note: 't2: 1 and 2 already together. t3 joins 3. Groups 1.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search after every log', idea: 'Add logs in time order and run a full BFS each time to check connectivity.', code: java`
// for each log in time order: add edge, then BFS from 0 and check all n are reached`, tc: 'O(m·(n + m))', sc: 'O(n + m)', why: 'Far too slow for 10⁵ logs.' },
      { level: 'optimal', name: 'Sort and union-find', idea: 'Count groups while merging; stop at one.', code: prog(HEAD, READ, java`
    static int[] p;
    static int find(int x) { while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; } return x; }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] logs = new long[m];
        int[] a = new int[m], b = new int[m];
        for (int i = 0; i < m; i++) {
            long t = ni(); a[i] = ni(); b[i] = ni();
            logs[i] = t * 200000L + i;           // sort by time, keep the index
        }
        Arrays.sort(logs);
        p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        int groups = n;
        if (groups == 1) { System.out.println(m == 0 ? 0 : logs[0] / 200000L); return; }
        for (long key : logs) {
            int i = (int) (key % 200000L);
            int x = find(a[i]), y = find(b[i]);
            if (x != y) { p[x] = y; if (--groups == 1) { System.out.println(key / 200000L); return; } }
        }
        System.out.println(-1);
    }
}`), tc: 'O(m log m)', sc: 'O(n + m)', why: 'Sorting dominates; each merge is nearly constant time.', gain: 'From repeated searches to one pass.' },
    ],
    edgeCases: ['Not enough logs to connect everyone: −1.', 'A log between two people already together changes nothing.', 'Logs come unsorted.'],
    related: ['a2z-disjoint-set', 'a2z-number-of-provinces', 'a2z-network-connected'],
  },
  {
    id: 'lc-final-prices-with-a-special-discount-in-a-shop',
    gist: 'For each item, the discount is the price of the first later item that costs the same or less. Print every final price. Here the first line holds n (up to 10⁵) and the second the prices.',
    example: '8 4 6 2 3 → 4 2 4 2 3. 1 2 3 4 5 → unchanged.',
    intuition: 'This is “next smaller or equal element”. Keep a stack of items still waiting for their discount, with prices rising from bottom to top. A new price pays off every waiting item that is at least as expensive, then waits itself.',
    pattern: { name: 'Monotonic stack, next smaller element', signals: ['First later element with a property', 'Each element answered once'] },
    viz: 'nge',
    dryRun: {
      input: '8 4 6 2 3',
      steps: [
        { note: '8 waits. 4 ≤ 8: item 0 gets 8 − 4 = 4. 4 waits.', state: '4 _ _ _ _' },
        { note: '6 waits. 2 pays off 6 and 4: 4 and 2.', state: '4 2 4 _ _' },
        { note: '3 waits. Nothing left pays 2 or 3.', state: '4 2 4 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan right for each item', idea: 'Look forward until a price at most the current one.', code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (p[j] <= p[i]) { ans[i] -= p[j]; break; }`, tc: 'O(n²)', sc: 'O(1)', why: 'Rising prices make every scan run to the end.' },
      { level: 'optimal', name: 'Stack of waiting items', idea: 'Each index is pushed and popped once.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] p = new int[n], ans = new int[n], st = new int[n];
        int top = 0;
        for (int i = 0; i < n; i++) {
            p[i] = ni();
            ans[i] = p[i];
            while (top > 0 && p[st[top - 1]] >= p[i]) ans[st[--top]] -= p[i];
            st[top++] = i;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Pushes and pops add up to 2n.', gain: 'From quadratic to linear.' },
    ],
    edgeCases: ['Equal later price counts as a discount.', 'The last item never gets a discount.', 'Rising prices: no discounts.'],
    related: ['a2z-next-greater-element', 'a2z-next-smaller-element', 'a2z-online-stock-span'],
  },
  {
    id: 'lc-break-a-palindrome',
    gist: 'Given a palindrome of lowercase letters, change exactly one letter so that it is not a palindrome and is the smallest such string alphabetically. Print it, or an empty line if impossible. Here the input is one line with the string (up to 1000 letters).',
    example: 'abccba → aaccba. a → empty. aa → ab. aba → abb.',
    intuition: 'To get the smallest string, make the earliest change you can, and make it an a. In the first half, the first letter that is not a can become a, and since its mirror stays the same the string stops being a palindrome. If the first half is all a, any change there keeps it smallest only by turning a later letter up, so change the last letter to b.',
    pattern: { name: 'Greedy on the earliest position', signals: ['Smallest string after one change', 'Symmetry rules out some moves'] },
    dryRun: {
      input: 'aba',
      steps: [
        { note: 'First half is just a. No letter there can drop to a.', state: '' },
        { note: 'The middle letter can’t help: changing it keeps a palindrome.', state: '' },
        { note: 'Change the last letter to b.', state: 'abb' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every change', idea: 'Try each position with each letter, keep the smallest non-palindrome.', code: java`
for (int i = 0; i < n; i++) for (char c = 'a'; c <= 'z'; c++) if (c != s[i]) { /* change, check palindrome, compare */ }`, tc: 'O(26·n²)', sc: 'O(n)', why: 'Fine at 1000 letters, but it misses the simple rule.' },
      { level: 'optimal', name: 'First non-a in the first half, else last to b', idea: 'Two cases cover every palindrome.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        int n = s.length;
        if (n == 1) { System.out.println(); return; }
        for (int i = 0; i < n / 2; i++) {
            if (s[i] != 'a') { s[i] = 'a'; System.out.println(new String(s)); return; }
        }
        s[n - 1] = 'b';
        System.out.println(new String(s));
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One scan over half the string.', gain: 'Direct rule, no search.' },
    ],
    edgeCases: ['One letter: impossible, print an empty line.', 'Odd length: the middle letter never helps.', 'All a: the answer ends in b.'],
    related: ['a2z-valid-palindrome', 'lc-make-string-anti-palindrome', 'a2z-largest-odd-number'],
  },
  {
    id: 'lc-sum-of-two-integers',
    gist: 'Add two integers without using + or −. Here the input is one line with a and b (each from −1000 to 1000).',
    example: '1 2 → 3. 2 3 → 5. −5 3 → −2.',
    intuition: 'XOR adds two numbers bit by bit while ignoring carries. AND finds where both bits are 1, which is exactly where a carry is made, and shifting it left puts each carry in the column it goes to. Repeat with the partial sum and the carries until no carries are left. In Java, int arithmetic wraps the same way for negative numbers, so it works for them too.',
    pattern: { name: 'Bitwise addition', signals: ['No arithmetic operators allowed', 'Sum = XOR plus shifted AND'] },
    dryRun: {
      input: '2 3',
      steps: [
        { note: '010 ^ 011 = 001, carry (010 & 011) << 1 = 100.', state: 'a=1, b=4' },
        { note: '001 ^ 100 = 101, carry 0.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count up one at a time', idea: 'Step a towards the answer using increment, which itself needs addition.', code: java`
// uses ++ and --, which the problem forbids in spirit`, tc: 'O(|b|)', sc: 'O(1)', why: 'Still uses arithmetic and doesn’t teach the idea.' },
      { level: 'optimal', name: 'XOR and carry loop', idea: 'Keep folding carries in until none are left.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int a = ni(), b = ni();
        while (b != 0) {
            int carry = (a & b) << 1;
            a = a ^ b;
            b = carry;
        }
        System.out.println(a);
    }
}`), tc: 'O(32)', sc: 'O(1)', why: 'Each round pushes the carries at least one bit left, so at most 32 rounds.', gain: 'Pure bit operations.' },
    ],
    edgeCases: ['A negative and a positive: two’s complement handles it.', 'One of them is 0: no loop runs.', 'In Python this needs a 32-bit mask; in Java it doesn’t.'],
    related: ['a2z-ith-bit', 'lc-minimize-xor', 'a2z-single-number'],
  },
  {
    id: 'lc-minimize-xor',
    gist: 'Find the positive integer x with as many set bits as num2 whose XOR with num1 is as small as possible. Here the input is one line with num1 and num2 (each from 1 to 10⁹).',
    example: '3 5 → 3. 1 12 → 3. 25 72 → 24.',
    intuition: 'XOR is smallest when x matches num1 on the highest bits. So spend x’s set bits on num1’s set bits from the top down. If bits are left over, put them in the lowest positions that are still 0, since an extra 1 there costs the least.',
    pattern: { name: 'Greedy bit placement', signals: ['Fixed number of set bits', 'Minimise XOR with a given number'] },
    dryRun: {
      input: '25 72',
      steps: [
        { note: '25 is 11001 and 72 has 2 set bits.', state: '' },
        { note: 'Copy num1’s two highest set bits: 16 and 8.', state: '11000 = 24' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every x with the right bit count', idea: 'Check all x up to 2³⁰.', code: java`
for (long x = 1; x < (1L << 31); x++) if (Long.bitCount(x) == k) best = Math.min(best, x ^ num1);`, tc: 'O(2³¹)', sc: 'O(1)', why: 'Billions of candidates.' },
      { level: 'optimal', name: 'High bits of num1 first, then low zeros', idea: 'Two passes over 31 bits.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int num1 = ni(), num2 = ni();
        int k = Integer.bitCount(num2), x = 0;
        for (int bit = 30; bit >= 0 && k > 0; bit--) {
            if ((num1 >> bit & 1) == 1) { x |= 1 << bit; k--; }
        }
        for (int bit = 0; bit <= 30 && k > 0; bit++) {
            if ((x >> bit & 1) == 0) { x |= 1 << bit; k--; }
        }
        System.out.println(x);
    }
}`), tc: 'O(31)', sc: 'O(1)', why: 'A constant number of bit checks.', gain: 'From billions of tries to 62 steps.' },
    ],
    edgeCases: ['Same bit count: x = num1 and the XOR is 0.', 'num2 has more bits than num1: fill low zeros.', 'num2 has fewer: drop num1’s lowest set bits.'],
    related: ['a2z-ith-bit', 'lc-sum-of-two-integers', 'a2z-count-set-bits'],
  },
  {
    id: 'lc-minimum-time-to-collect-all-apples-in-a-tree',
    gist: 'A tree of n nodes, rooted at 0, where each edge takes 1 second to walk. Some nodes have an apple. Starting and ending at node 0, print the least time to collect every apple. Here the first line holds n (up to 10⁵), the next n − 1 lines each hold an edge, and the last line holds n flags (1 if a node has an apple).',
    example: 'n 7, edges 0-1 0-2 1-4 1-5 2-3 2-6, apples at 2 4 5 → 8.',
    intuition: 'An edge must be walked, down and back, exactly when the subtree below it holds an apple. So the answer is twice the number of such edges. Find each node’s parent, then go from the deepest nodes up, marking a parent as needed whenever a child is needed.',
    pattern: { name: 'Subtree flag counting', signals: ['Round trip from the root', 'An edge is needed if anything below it is'] },
    viz: 'traversal',
    dryRun: {
      input: 'the example tree, apples at 2 4 5',
      steps: [
        { note: 'Nodes 4 and 5 have apples, so edges 1-4 and 1-5 are needed, and node 1 is marked.', state: '' },
        { note: 'Node 1 marked: edge 0-1 is needed. Node 2 has an apple: edge 0-2 needed.', state: '4 edges' },
        { note: 'Twice 4 edges.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Walk to each apple separately', idea: 'Sum the round trip to every apple.', code: java`
// for each apple: 2 * depth(apple)   — counts shared edges many times`, tc: 'O(n²)', sc: 'O(n)', why: 'Shared edges are counted again and again, which gives a wrong, larger answer.' },
      { level: 'optimal', name: 'BFS order, then fold flags upward', idea: 'Reverse BFS order visits children before parents.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] eu = new int[n - 1], ev = new int[n - 1], deg = new int[n + 1];
        for (int i = 0; i < n - 1; i++) { eu[i] = ni(); ev[i] = ni(); deg[eu[i] + 1]++; deg[ev[i] + 1]++; }
        for (int i = 0; i < n; i++) deg[i + 1] += deg[i];
        int[] adj = new int[2 * (n - 1)], pos = deg.clone();
        for (int i = 0; i < n - 1; i++) { adj[pos[eu[i]]++] = ev[i]; adj[pos[ev[i]]++] = eu[i]; }
        boolean[] need = new boolean[n];
        for (int i = 0; i < n; i++) need[i] = ni() == 1;
        int[] order = new int[n], par = new int[n];
        par[0] = -1;
        int head = 0, tail = 0;
        order[tail++] = 0;
        while (head < tail) {
            int u = order[head++];
            for (int k = deg[u]; k < deg[u + 1]; k++) {
                int v = adj[k];
                if (v != par[u]) { par[v] = u; order[tail++] = v; }
            }
        }
        int edges = 0;
        for (int i = n - 1; i > 0; i--) {
            int u = order[i];
            if (need[u]) { edges++; need[par[u]] = true; }
        }
        System.out.println(2 * edges);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One BFS and one backward pass.', gain: 'Correct, linear and free of deep recursion.' },
    ],
    edgeCases: ['No apples: 0.', 'An apple only at the root: 0.', 'Edges may be given child-first, so treat them as undirected.'],
    related: ['lc-time-needed-to-inform-all-employees', 'a2z-burn-tree', 'a2z-max-depth'],
  },
  {
    id: 'lc-find-all-possible-recipes-from-given-supplies',
    gist: 'Each recipe needs a list of ingredients, and an ingredient can be a supply you start with or another recipe. Print every recipe you can make, in input order, one per line. Here the first line holds r (up to 100), then each recipe on its own line as its name, a count k and k ingredient names, and the last line holds the count of supplies followed by their names.',
    example: 'bread needs yeast flour; sandwich needs bread meat; supplies yeast flour meat → bread, sandwich.',
    intuition: 'Think of it as a graph: an arrow from each ingredient to each recipe that uses it. Start a queue with the supplies. When an item becomes available, tell every recipe that uses it; a recipe whose missing count drops to 0 becomes available too. This is Kahn’s topological sort, and recipes stuck in a cycle never reach 0.',
    pattern: { name: 'Topological sort with in-degree', signals: ['Items that depend on other items', 'Cycles mean “can’t make”'] },
    viz: 'graph',
    dryRun: {
      input: 'bread (yeast flour), sandwich (bread meat), supplies yeast flour meat',
      steps: [
        { note: 'Missing counts: bread 2, sandwich 2. Queue: yeast flour meat.', state: '' },
        { note: 'yeast and flour drop bread to 0: bread joins the queue. meat drops sandwich to 1.', state: 'bread' },
        { note: 'bread drops sandwich to 0.', state: 'bread, sandwich' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat until nothing changes', idea: 'Sweep all recipes, making any whose ingredients are all available, until a sweep adds nothing.', code: java`
boolean changed = true;
while (changed) { changed = false; for (each recipe not made) if (all ingredients available) { make it; changed = true; } }`, tc: 'O(r · total ingredients)', sc: 'O(total)', why: 'Each sweep may make only one recipe.' },
      { level: 'optimal', name: 'Kahn’s algorithm', idea: 'Count missing ingredients and release recipes when the count hits 0.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int r = Integer.parseInt(br.readLine().trim());
        String[] names = new String[r];
        int[] missing = new int[r];
        Map<String, List<Integer>> usedBy = new HashMap<>();
        for (int i = 0; i < r; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            names[i] = st.nextToken();
            int k = Integer.parseInt(st.nextToken());
            missing[i] = k;
            for (int j = 0; j < k; j++) usedBy.computeIfAbsent(st.nextToken(), x -> new ArrayList<>()).add(i);
        }
        StringTokenizer st = new StringTokenizer(br.readLine());
        int s = Integer.parseInt(st.nextToken());
        ArrayDeque<String> q = new ArrayDeque<>();
        for (int i = 0; i < s; i++) q.add(st.nextToken());
        boolean[] made = new boolean[r];
        while (!q.isEmpty()) {
            List<Integer> users = usedBy.get(q.poll());
            if (users == null) continue;
            for (int i : users) if (--missing[i] == 0) { made[i] = true; q.add(names[i]); }
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < r; i++) if (made[i]) sb.append(names[i]).append('\n');
        System.out.print(sb);
    }
}`), tc: 'O(r + total ingredients + supplies)', sc: 'O(total)', why: 'Each item is taken from the queue once and each arrow is followed once.', gain: 'One pass instead of many sweeps.' },
    ],
    edgeCases: ['Two recipes that need each other: neither is made.', 'An ingredient that is neither a supply nor a recipe blocks its recipe.', 'Nothing can be made: print nothing.'],
    related: ['a2z-topo-sort', 'a2z-course-schedule', 'a2z-course-schedule-ii'],
  },
];
