import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1400, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1400_F: Lesson[] = [
  {
    id: 'cf-1167C',
    gist: 'Users in the same group are friends, and news spreads through friends of friends. For each user, how many people end up knowing the news if they start it?',
    example: 'Groups {2,5,4}, {1,2}, {1}, {6,7} → 4 4 1 4 4 2 2.',
    intuition:
      'News reaches exactly the users connected to the starter through any chain of shared groups, so the answer for a user is the size of their connected component. Building every friend edge could be huge, since a group of k people has k² pairs. A group only needs to be connected, not fully linked, so join each member with the first member of the group. That is k − 1 unions per group. A disjoint set union then gives every component size.',
    pattern: { name: 'Disjoint set union for component sizes', signals: ['Groups that merge people together', 'Reachability through chains', 'Answer depends only on the component'] },
    dryRun: {
      input: 'n = 7, groups {2,5,4}, {}, {1,2}, {1}, {6,7}',
      steps: [
        { note: 'Group 1: union 2–5, 2–4.', state: '{2,4,5}' },
        { note: 'Group 3: union 1–2.', state: '{1,2,4,5}' },
        { note: 'Group 5: union 6–7.', state: '{6,7}' },
        { note: 'User 3 is alone.', state: '4 4 1 4 4 2 2' },
      ],
    },
    viz: 'graph',
    approaches: [
      {
        level: 'brute',
        name: 'BFS from every user over all friend pairs',
        idea: 'Build every pair inside each group as an edge, then run a search from each user.',
        code: java`
for (int s = 1; s <= n; s++) {
    boolean[] seen = new boolean[n + 1];
    // BFS over the full friend graph, count reached users
}`,
        tc: 'O(n · (n + Σk²))',
        sc: 'O(Σk²)',
        why: 'A single group of 5·10⁵ users would create 2.5·10¹¹ edges.',
      },
      {
        level: 'optimal',
        name: 'Union each member with the group leader',
        idea: 'DSU with union by size and path compression; print the size of each user\u2019s root.',
        gain: 'Near-linear in n plus the total group size.',
        code: java`
import java.io.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int[] parent, size;

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }

    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 1; i <= n; i++) { parent[i] = i; size[i] = 1; }
        for (int g = 0; g < m; g++) {
            int k = nextInt();
            if (k == 0) continue;
            int first = nextInt();
            for (int i = 1; i < k; i++) {
                int a = find(first), b = find(nextInt());
                if (a == b) continue;
                if (size[a] < size[b]) { int tmp = a; a = b; b = tmp; }
                parent[b] = a;
                size[a] += size[b];
            }
        }
        StringBuilder out = new StringBuilder();
        for (int i = 1; i <= n; i++) out.append(size[find(i)]).append(i == n ? '\n' : ' ');
        System.out.print(out);
    }
}`,
        tc: 'O((n + Σk) · α(n))',
        sc: 'O(n)',
        why: 'An iterative find avoids deep recursion on long chains.',
      },
    ],
    edgeCases: ['Empty groups (k = 0) add nothing.', 'A user in no group has answer 1.', 'Users can appear in several groups; that is what joins components.'],
    related: ['cses-1666', '/t/graphs'],
  },
  {
    id: 'cf-1143C',
    gist: 'In a rooted tree, repeatedly delete the smallest vertex that disrespects its parent and whose children all disrespect it. List the deletion order.',
    example: 'Parents 3 1 −1 2 3, flags 1 1 0 1 0 → 1 2 4.',
    intuition:
      'Check whether a deletion can change anyone else\u2019s status. When v is deleted, its children move to v\u2019s parent. Those children all have flag 1 (that was the condition), and v also had flag 1, so the parent\u2019s set of respecting children is unchanged. The children\u2019s own flags do not change either. So a vertex is deletable at the end exactly when it was deletable at the start: flag 1 and no child with flag 0. Deleting them in increasing index order is then just listing them.',
    pattern: { name: 'Prove the process is static, then answer directly', signals: ['A process that repeatedly removes items', 'Removal rules look local', 'Order is by smallest index'] },
    dryRun: {
      input: 'Parents 3 1 −1 2 3, flags 1 1 0 1 0',
      steps: [
        { note: 'Vertex 5 has flag 0, so its parent 3 is respected. 3 is the root anyway.', state: 'block 3' },
        { note: 'Vertices with flag 1: 1, 2, 4.', state: 'candidates 1 2 4' },
        { note: 'None of them has a child with flag 0.', state: '1 2 4' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Simulate the deletions',
        idea: 'Each round, scan all alive vertices, delete the smallest valid one and reattach its children.',
        code: java`
while (true) {
    int pick = -1;
    for (int v = 1; v <= n && pick < 0; v++)
        if (alive[v] && canDelete(v)) pick = v;
    if (pick < 0) break;
    // move pick's children to parent[pick]
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Up to 10⁵ deletions, each with a full scan.',
      },
      {
        level: 'optimal',
        name: 'Mark parents of respecting children',
        idea: 'A vertex is blocked if its flag is 0 or some child has flag 0. Print every unblocked non-root vertex in order.',
        gain: 'One pass over the parent list.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        boolean[] ok = new boolean[n + 1];
        int[] parent = new int[n + 1], flag = new int[n + 1];
        for (int i = 1; i <= n; i++) {
            in.nextToken(); parent[i] = (int) in.nval;
            in.nextToken(); flag[i] = (int) in.nval;
            ok[i] = flag[i] == 1;
        }
        for (int i = 1; i <= n; i++)
            if (parent[i] != -1 && flag[i] == 0) ok[parent[i]] = false;
        StringBuilder line = new StringBuilder();
        for (int i = 1; i <= n; i++) if (ok[i]) line.append(i).append(' ');
        System.out.println(line.length() == 0 ? "-1" : line.toString().trim());
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The root has flag 0, so it is never printed.',
      },
    ],
    edgeCases: ['Nothing deletable: print −1.', 'A leaf with flag 1 is always deletable.', 'Parents are read as −1 for the root, so use a reader that handles signs.'],
    related: ['cses-1674', '/t/trees'],
  },
  {
    id: 'cf-1110B',
    gist: 'Cover every broken segment of a stick using at most k tape pieces, with the least total tape.',
    example: 'Broken 20 30 75 80, k = 2 → 17: tape 20–30 (11) and 75–80 (6).',
    intuition:
      'With one piece you must cover from the first broken segment to the last: bₙ − b₁ + 1. Each extra piece lets you cut the tape at one gap between neighbouring broken segments and save that gap\u2019s empty length. With k pieces you can make k − 1 cuts, so cut at the k − 1 widest gaps.',
    pattern: { name: 'Start with one block, remove the largest gaps', signals: ['Cover sorted points with at most k intervals', 'Minimise total length', 'Equivalent to choosing where to split'] },
    dryRun: {
      input: 'Broken 1 2 4 60 87, k = 3',
      steps: [
        { note: 'One piece: 87 − 1 + 1 = 87.', state: '87' },
        { note: 'Gaps: 0, 1, 55, 26.', state: 'sorted 55 26 1 0' },
        { note: 'Cut the two widest: 87 − 55 − 26.', state: '6' },
      ],
    },
    viz: 'sort',
    approaches: [
      {
        level: 'brute',
        name: 'Try every split into at most k groups',
        idea: 'Choose up to k − 1 cut points among n − 1 gaps and price each.',
        code: java`
// For every subset of up to k-1 gap positions: total = sum of (last - first + 1) per group.`,
        tc: 'O(C(n, k) · n)',
        sc: 'O(n)',
        why: 'Combinatorial blow-up for n = 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort the gaps',
        idea: 'Answer = bₙ − b₁ + 1 − (sum of the k − 1 largest gaps).',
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
        int n = nextInt(), m = nextInt(), k = nextInt();
        int[] b = new int[n];
        for (int i = 0; i < n; i++) b[i] = nextInt();
        int[] gaps = new int[Math.max(0, n - 1)];
        for (int i = 0; i + 1 < n; i++) gaps[i] = b[i + 1] - b[i] - 1;
        Arrays.sort(gaps);
        long total = (long) b[n - 1] - b[0] + 1;
        for (int i = 0; i < k - 1; i++) total -= gaps[gaps.length - 1 - i];
        System.out.println(total);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'k ≤ n, so there are always at least k − 1 gaps to remove.',
      },
    ],
    edgeCases: ['k = n: one piece per broken segment, total n.', 'k = 1: one long piece.', 'Adjacent broken segments have gap 0, so cutting there saves nothing.'],
    related: ['cf-1539C', '/t/greedy', '/t/sorting'],
  },
  {
    id: 'cf-414B',
    gist: 'Count sequences of length k with values from 1 to n where each term divides the next. Answer modulo 10⁹ + 7.',
    example: 'n = 3, k = 2 → 5: (1,1) (1,2) (1,3) (2,2) (3,3).',
    intuition:
      'Let dp[v] be the number of good sequences of the current length that end with v. A sequence ending with v can be extended by any multiple of v: v, 2v, 3v, … up to n. So for each length, push dp[v] into every multiple. The number of multiples over all v is about n log n, and we repeat it k − 1 times.',
    pattern: { name: 'Counting DP pushed to multiples', signals: ['Each term divides the next', 'Count sequences of fixed length', 'n and k up to a few thousand'] },
    dryRun: {
      input: 'n = 3, k = 2',
      steps: [
        { note: 'Length 1: dp = [1, 1, 1] for values 1, 2, 3.', state: '1 1 1' },
        { note: 'Push 1 to 1, 2, 3; push 2 to 2; push 3 to 3.', state: '1 2 2' },
        { note: 'Sum.', state: '5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Generate every sequence',
        idea: 'Recursively try every next value and keep those that are multiples.',
        code: java`
static long count(int last, int left) {
    if (left == 0) return 1;
    long c = 0;
    for (int v = last; v <= n; v += last) c += count(v, left - 1);
    return c % MOD;
}`,
        tc: 'Exponential in k',
        sc: 'O(k)',
        why: 'Without memoisation the same (last, left) is solved many times.',
      },
      {
        level: 'optimal',
        name: 'Layered DP over multiples',
        idea: 'For each of the k − 1 steps, nd[w] += dp[v] for every multiple w of v.',
        gain: 'O(k · n log n), about 3·10⁷ steps.',
        code: java`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        final long MOD = 1_000_000_007L;
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        long[] dp = new long[n + 1];
        for (int v = 1; v <= n; v++) dp[v] = 1;
        for (int step = 1; step < k; step++) {
            long[] next = new long[n + 1];
            for (int v = 1; v <= n; v++)
                for (int w = v; w <= n; w += v) next[w] = (next[w] + dp[v]) % MOD;
            dp = next;
        }
        long total = 0;
        for (int v = 1; v <= n; v++) total = (total + dp[v]) % MOD;
        System.out.println(total);
    }
}`,
        tc: 'O(k · n log n)',
        sc: 'O(n)',
        why: 'Only the previous layer is needed, so two arrays are enough.',
      },
    ],
    edgeCases: ['k = 1: every single value works, answer n.', 'n = 1: only the all-ones sequence.', 'A term may repeat, since v divides v.'],
    related: ['cf-1350B', 'cses-1633', '/t/dynamic-programming'],
  },
];
