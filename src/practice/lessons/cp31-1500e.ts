import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1500, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1500_E: Lesson[] = [
  {
    id: 'cf-1106D',
    gist: 'Walk a connected graph from node 1, writing each node when first reached. Print the smallest order you can write.',
    example: 'Edges 1–4, 3–4, 5–4, 3–2, 1–5 → 1 4 3 2 5.',
    intuition:
      'Walking back over old edges is free, so at any moment you can step to any unvisited node that touches a visited one. The set of such nodes is the frontier. To make the sequence smallest, always write the smallest node in the frontier next. A min-heap keeps the frontier sorted: pop the smallest, write it, push its unvisited neighbours. This is BFS with the queue swapped for a priority queue.',
    pattern: { name: 'Best-first search with a min-heap frontier', signals: ['Lexicographically smallest visiting order', 'Revisiting is allowed', 'Reachable set grows one node at a time'] },
    dryRun: {
      input: 'Edges 1–4, 3–4, 5–4, 3–2, 1–5',
      steps: [
        { note: 'Write 1; frontier {4, 5}.', state: '1' },
        { note: 'Pop 4; add 3 (5 is already in).', state: '1 4 | {3, 5}' },
        { note: 'Pop 3; add 2.', state: '1 4 3 | {2, 5}' },
        { note: 'Pop 2, then 5.', state: '1 4 3 2 5' },
      ],
    },
    viz: 'heap',
    approaches: [
      {
        level: 'brute',
        name: 'Try every order',
        idea: 'Check every permutation starting with 1 for reachability, keep the smallest.',
        code: java`
// n! permutations, each checked in O(n + m)`,
        tc: 'O(n! · (n + m))',
        sc: 'O(n)',
        why: 'Hopeless past n = 10.',
      },
      {
        level: 'better',
        name: 'Scan for the smallest frontier node',
        idea: 'Keep a frontier flag array and scan it from 1 each step.',
        gain: 'Polynomial.',
        code: java`
for (int step = 1; step < n; step++) {
    int x = 1;
    while (!inFrontier[x]) x++;
    // write x, mark its neighbours as frontier
}`,
        tc: 'O(n² + m)',
        sc: 'O(n + m)',
        why: '10¹⁰ steps at n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Min-heap frontier',
        idea: 'Push 1; pop the smallest, print it, push unseen neighbours, mark them seen on push.',
        gain: 'Log time per node.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < m; i++) {
            int u = nextInt(), v = nextInt();
            adj.get(u).add(v);
            adj.get(v).add(u);
        }
        boolean[] seen = new boolean[n + 1];
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        pq.add(1);
        seen[1] = true;
        StringBuilder out = new StringBuilder();
        while (!pq.isEmpty()) {
            int x = pq.poll();
            out.append(x).append(' ');
            for (int y : adj.get(x))
                if (!seen[y]) { seen[y] = true; pq.add(y); }
        }
        System.out.println(out.toString().trim());
    }
}`,
        tc: 'O((n + m) log n)',
        sc: 'O(n + m)',
        why: 'Marking on push keeps each node in the heap once, even with repeated edges.',
      },
    ],
    edgeCases: ['Self-loops and repeated edges: the seen flag ignores them.', 'n = 1: just 1.', 'A plain BFS queue gives the wrong order.'],
    related: ['/t/heaps', '/t/graphs'],
  },
  {
    id: 'cf-1101C',
    gist: 'Split segments into two non-empty groups so no segment in one group touches one in the other, or print −1.',
    example: '[5, 5] and [2, 3] → groups 2 and 1.',
    intuition:
      'Two groups never touching means there is a gap on the number line: a point where everything in group 1 ends before everything in group 2 starts. Sort segments by left end and keep the furthest right end seen so far. The first time a segment starts after that furthest end, the segments before it form a closed block. Put them in group 1 and everything else in group 2. If no such gap exists, all segments are chained together, so the answer is −1.',
    pattern: { name: 'Sort by start, find the first gap', signals: ['Split intervals into non-touching groups', 'Merged intervals', 'Any valid answer'] },
    dryRun: {
      input: '[3, 3], [4, 4], [5, 5]',
      steps: [
        { note: 'Sorted by left: [3, 3], [4, 4], [5, 5].', state: 'max end = 3' },
        { note: '[4, 4] starts at 4 > 3: gap found.', state: 'split' },
        { note: 'First segment goes to group 1, the rest to group 2.', state: '1 2 2' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'Test all 2ⁿ assignments for touching pairs.',
        code: java`
// 2^n assignments, each checked pairwise in O(n²)`,
        tc: 'O(2ⁿ · n²)',
        sc: 'O(n)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sweep with the running maximum end',
        idea: 'Sort indices by left end; at the first start beyond the running max end, cut.',
        gain: 'O(n log n).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int[] l = new int[n], r = new int[n];
            long[] key = new long[n];
            for (int i = 0; i < n; i++) {
                l[i] = nextInt(); r[i] = nextInt();
                key[i] = ((long) l[i] << 20) | i;
            }
            Arrays.sort(key);
            int[] group = new int[n];
            Arrays.fill(group, 2);
            int maxEnd = -1;
            boolean cut = false;
            for (int k = 0; k < n; k++) {
                int i = (int) (key[k] & ((1 << 20) - 1));
                if (k > 0 && l[i] > maxEnd) { cut = true; break; }
                group[i] = 1;
                maxEnd = Math.max(maxEnd, r[i]);
            }
            if (!cut) { out.append("-1\n"); continue; }
            for (int i = 0; i < n; i++) out.append(group[i]).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Packing the index into the low bits lets a primitive sort carry it along.',
      },
    ],
    edgeCases: ['Touching at an endpoint counts as overlap, so use a strict >.', 'All segments chained: −1.', 'Group 1 is never empty because the first segment always joins it.'],
    related: ['/t/sorting', '/t/greedy'],
  },
  {
    id: 'cf-1084C',
    gist: 'Count non-empty increasing sequences of positions holding a, with a b between every two chosen positions. Modulo 10⁹ + 7.',
    example: 'abbaa → 5.',
    intuition:
      'Cut the string at every b. Inside one piece there is no b, so you may choose at most one a from it. Across pieces a b always lies between them. So each piece with c letters a offers c + 1 choices: one of its a\u2019s, or none. Multiply the choices over all pieces and subtract 1 for the empty choice.',
    pattern: { name: 'Independent blocks multiply', signals: ['A separator must lie between picks', 'Count subsequences', 'At most one pick per block'] },
    dryRun: {
      input: 's = abbaa',
      steps: [
        { note: 'Split at b: "a", "", "aa".', state: 'counts 1, 0, 2' },
        { note: 'Choices: 2 · 1 · 3.', state: '6' },
        { note: 'Remove the empty sequence.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Enumerate subsets of a positions',
        idea: 'Try every subset and check for a b between neighbours.',
        code: java`
// 2^(number of a) subsets, each checked in O(n)`,
        tc: 'O(2ᵃ · n)',
        sc: 'O(n)',
        why: 'Up to 10⁵ letters a.',
      },
      {
        level: 'better',
        name: 'DP ending at each a',
        idea: 'ways[i] = 1 + sum of ways of all a\u2019s before the last b before i.',
        gain: 'Polynomial, and linear with a running prefix sum.',
        code: java`
long total = 0, beforeB = 0;   // beforeB = sum of ways up to the last b
for (char c : s.toCharArray()) {
    if (c == 'b') beforeB = total;
    else if (c == 'a') total = (total + 1 + beforeB) % MOD;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Correct, but the product form is easier to see.',
      },
      {
        level: 'optimal',
        name: 'Product of (count + 1) per block',
        idea: 'Count a\u2019s between b\u2019s; multiply (count + 1); subtract 1.',
        gain: 'Same time, one line of reasoning.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        long ans = 1, count = 0;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == 'a') count++;
            else if (c == 'b') { ans = ans * (count + 1) % MOD; count = 0; }
        }
        ans = ans * (count + 1) % MOD;
        System.out.println((ans - 1 + MOD) % MOD);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Letters other than a and b neither separate nor count, so skip them.',
      },
    ],
    edgeCases: ['No a at all: answer 0.', 'No b: only single a\u2019s count.', 'Do not forget the last block after the final b.'],
    related: ['/t/dynamic-programming', '/t/arrays-hashing'],
  },
  {
    id: 'cf-982C',
    gist: 'Remove as many tree edges as possible so every remaining component has an even size, or print −1.',
    example: 'Edges 2–4, 4–1, 3–1 → 1.',
    intuition:
      'If n is odd, the pieces cannot all be even, so print −1. Otherwise root the tree anywhere and compute subtree sizes. Cutting the edge above a vertex separates its subtree; that is safe exactly when the subtree size is even, and the rest stays even too. Cuts at different even subtrees do not interfere, so count every non-root vertex with an even subtree.',
    pattern: { name: 'Subtree size parity', signals: ['Cut tree edges', 'Every component has a size property', 'Maximise the number of cuts'] },
    dryRun: {
      input: 'n = 4, edges 2–4, 4–1, 3–1, root 1',
      steps: [
        { note: 'Children: 1 → 4, 3; 4 → 2.', state: 'tree' },
        { note: 'Sizes: 2 = 1, 3 = 1, 4 = 2, 1 = 4.', state: 'sizes' },
        { note: 'Non-root even: vertex 4.', state: 'answer 1' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of cuts',
        idea: 'For each subset of edges, check component sizes.',
        code: java`
// 2^(n-1) subsets, each checked with a DSU`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'n up to 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Count even subtrees',
        idea: 'BFS order from the root, sizes in reverse order, count even sizes except the root.',
        gain: 'Linear, no recursion.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt();
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < n - 1; i++) {
            int u = nextInt(), v = nextInt();
            adj.get(u).add(v);
            adj.get(v).add(u);
        }
        if (n % 2 == 1) { System.out.println(-1); return; }
        int[] order = new int[n], parent = new int[n + 1], size = new int[n + 1];
        order[0] = 1;
        parent[1] = -1;
        for (int head = 0, tail = 1; head < tail; head++) {
            int x = order[head];
            for (int y : adj.get(x))
                if (y != parent[x]) { parent[y] = x; order[tail++] = y; }
        }
        int cuts = 0;
        for (int k = n - 1; k >= 0; k--) {
            int x = order[k];
            size[x]++;
            if (parent[x] > 0) size[parent[x]] += size[x];
            if (x != 1 && size[x] % 2 == 0) cuts++;
        }
        System.out.println(cuts);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Processing vertices in reverse BFS order finishes children before parents, which avoids deep recursion.',
      },
    ],
    edgeCases: ['n odd: −1.', 'n = 2: no cut possible, answer 0.', 'A long path: recursion would overflow the stack.'],
    related: ['cses-1674', '/t/trees'],
  },
];
