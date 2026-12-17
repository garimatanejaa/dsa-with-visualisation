import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch L. */
export const CO_L: Lesson[] = [
  {
    id: 'lc-dot-product-of-two-sparse-vectors',
    gist: 'Design a sparse vector that stores only its non-zero entries, and compute the dot product of two of them. Here the first line holds n (up to 10⁵), then the two vectors on the next two lines (values 0 to 100, mostly zeros).',
    example: '1 0 0 2 3 and 0 3 0 4 0 → 8.',
    intuition: 'Most entries are zero and contribute nothing. Store each vector as a sorted list of (index, value) pairs. To multiply, walk both lists together like a merge: when indices match, add the product; otherwise move the one with the smaller index.',
    pattern: { name: 'Sparse storage with a two-pointer merge', signals: ['Mostly zeros', 'Combine two sorted index lists'] },
    viz: 'merge',
    dryRun: {
      input: '(0,1) (3,2) (4,3) and (1,3) (3,4)',
      steps: [
        { note: 'Index 0 vs 1: move the first. 3 vs 1: move the second.', state: '' },
        { note: 'Index 3 matches: 2 × 4 = 8. Then the second list ends.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Dense arrays', idea: 'Multiply position by position.', code: java`
long s = 0; for (int i = 0; i < n; i++) s += (long) a[i] * b[i];`, tc: 'O(n)', sc: 'O(n)', why: 'Spends time and memory on zeros.' },
      { level: 'better', name: 'Hash map of non-zeros', idea: 'Look up each non-zero of the smaller vector in the other.', code: java`
for (var e : small.entrySet()) s += e.getValue() * big.getOrDefault(e.getKey(), 0);`, tc: 'O(min(k₁, k₂))', sc: 'O(k)', why: 'Hashing overhead; fine in practice.' },
      { level: 'optimal', name: 'Index-value pairs and a merge', idea: 'O(k₁ + k₂).', code: prog(HEAD, READ, java`
    static int[][] sparse(int n) throws IOException {
        int[] idx = new int[n], val = new int[n];
        int k = 0;
        for (int i = 0; i < n; i++) { int v = ni(); if (v != 0) { idx[k] = i; val[k++] = v; } }
        return new int[][]{Arrays.copyOf(idx, k), Arrays.copyOf(val, k)};
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] a = sparse(n), b = sparse(n);
        long dot = 0;
        for (int i = 0, j = 0; i < a[0].length && j < b[0].length; ) {
            if (a[0][i] == b[0][j]) dot += (long) a[1][i++] * b[1][j++];
            else if (a[0][i] < b[0][j]) i++;
            else j++;
        }
        System.out.println(dot);
    }
}`), tc: 'O(n) to read, O(k₁ + k₂) to multiply', sc: 'O(k)', why: 'Only non-zeros are stored and visited.', gain: 'When one vector is far shorter, binary search its indices in the other for O(k₁ log k₂).' },
    ],
    edgeCases: ['A vector of all zeros: 0.', 'No shared non-zero indices: 0.', 'Use long for the sum.'],
    related: ['a2z-merge-sorted-arrays', 'a2z-union-sorted', 'lc-snapshot-array'],
  },
  {
    id: 'lc-maximum-xor-product',
    gist: 'Given a, b and n, choose x with 0 ≤ x < 2ⁿ to make (a XOR x) × (b XOR x) as large as possible, and print it modulo 10⁹ + 7. Here the input is a, b and n (a, b below 2⁵⁰, n up to 50).',
    example: 'a 12, b 5, n 4 → 98. a 6, b 7, n 5 → 930.',
    intuition: 'x can only change the low n bits. Where a and b have the same low bit, x can make it 1 in both, which always helps. Where they differ, exactly one of them gets the 1 whatever x is, so the sum A + B is fixed and the product is largest when A and B are as close as possible: hand each differing bit, from high to low, to whichever value is currently smaller.',
    pattern: { name: 'Bit greedy: fixed sum, balance the parts', signals: ['XOR with a free mask', 'Maximise a product'] },
    dryRun: {
      input: 'a 12 (1100), b 5 (0101), n 4',
      steps: [
        { note: 'Bit 3: differ; A = B = 0 so far, give it to A: A 8.', state: '' },
        { note: 'Bit 2: both 1, keep both: A 12, B 4. Bit 1: both 0, set both: A 14, B 6.', state: '' },
        { note: 'Bit 0: differ; B is smaller, B 7. 14 × 7 = 98.', state: '98' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every x', idea: '2ⁿ values of x.', code: java`
for (long x = 0; x < (1L << n); x++) best = Math.max(best, (a ^ x) * (b ^ x));`, tc: 'O(2ⁿ)', sc: 'O(1)', why: '2⁵⁰ is far too many, and the product overflows a long.' },
      { level: 'optimal', name: 'Greedy per bit', idea: 'Equal bits become 1; differing bits go to the smaller side.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        long a = Long.parseLong(st.nextToken()), b = Long.parseLong(st.nextToken());
        int n = Integer.parseInt(st.nextToken());
        long A = (a >> n) << n, B = (b >> n) << n;           // high bits are fixed
        for (int i = n - 1; i >= 0; i--) {
            long ai = (a >> i) & 1, bi = (b >> i) & 1;
            if (ai == bi) { A |= 1L << i; B |= 1L << i; }
            else if (A > B) B |= 1L << i;
            else A |= 1L << i;
        }
        long mod = 1_000_000_007L;
        System.out.println((A % mod) * (B % mod) % mod);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One decision per bit.', gain: 'From 2ⁿ to n.' },
    ],
    edgeCases: ['n = 0: x must be 0, so the answer is a × b mod p.', 'Compare A and B before the modulo, since they fit in a long.', 'Equal a and b: every low bit becomes 1.'],
    related: ['a2z-max-xor-pair', 'a2z-count-set-bits', 'lc-reverse-bits'],
  },
  {
    id: 'lc-max-points-on-a-line',
    gist: 'Given distinct points, find the most that lie on one straight line. Here the first line holds n (up to 300), then n lines “x y” (±10⁴).',
    example: '(1,1) (2,2) (3,3) → 3.',
    intuition: 'Fix one point; every other point defines a direction from it, and points on the same line through it share a direction. Count directions with a hash map. Store each direction as a reduced fraction (dy, dx) with a fixed sign so equal slopes give equal keys, avoiding floating-point errors.',
    pattern: { name: 'Anchor + slope counting', signals: ['Collinear points', 'Exact slopes with gcd'] },
    dryRun: {
      input: '(1,1) (2,2) (3,3)',
      steps: [
        { note: 'From (1,1): (1,1) and (2,2) both reduce to direction (1,1).', state: 'count 2' },
        { note: 'Plus the anchor itself: 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair defines a line; count points on it', idea: 'Cross-product check for each third point.', code: java`
for (i) for (j > i) { int c = 0; for (k) if ((long)(y[j]-y[i])*(x[k]-x[i]) == (long)(y[k]-y[i])*(x[j]-x[i])) c++; best = Math.max(best, c); }`, tc: 'O(n³)', sc: 'O(1)', why: '2.7·10⁷ is fine at n = 300, but grows fast.' },
      { level: 'optimal', name: 'Slopes from each anchor', idea: 'O(n²) with a map per anchor.', code: prog(HEAD, READ, java`
    static int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] x = new int[n], y = new int[n];
        for (int i = 0; i < n; i++) { x[i] = ni(); y[i] = ni(); }
        int best = Math.min(n, 1);
        for (int i = 0; i < n; i++) {
            HashMap<Long, Integer> cnt = new HashMap<>();
            for (int j = i + 1; j < n; j++) {
                int dx = x[j] - x[i], dy = y[j] - y[i];
                int g = gcd(Math.abs(dx), Math.abs(dy));
                dx /= g; dy /= g;
                if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }   // one sign per direction
                long key = (long) dx * 100_000 + dy;
                best = Math.max(best, cnt.merge(key, 1, Integer::sum) + 1);
            }
        }
        System.out.println(best);
    }
}`), tc: 'O(n² log C)', sc: 'O(n)', why: 'n anchors, n slopes each, a gcd per slope.', gain: 'Exact keys, no floating point.' },
    ],
    edgeCases: ['One point: 1.', 'Vertical lines: dx = 0, normalised to dy = 1.', 'Horizontal lines: dy = 0, dx = 1 after reduction.'],
    related: ['a2z-two-sum', 'lc-k-closest-points-to-origin', 'a2z-gcd'],
  },
  {
    id: 'lc-exclusive-time-of-functions',
    gist: 'A single-threaded CPU runs n functions; logs read “id:start:t” or “id:end:t”. A start at t begins at the start of time unit t; an end at t finishes at the end of unit t. Print each function’s exclusive time (time not spent in functions it called). Here the first line holds n and the number of logs m (up to 500), then the logs in order.',
    example: 'n 2: 0:start:0, 1:start:2, 1:end:5, 0:end:6 → 3 4.',
    intuition: 'The running function is the top of a call stack. Keep prev, the time when the current stretch began. On a start, credit the stack top with t − prev, push, and set prev = t. On an end, credit the top with t − prev + 1 (ends are inclusive), pop, and set prev = t + 1.',
    pattern: { name: 'Call stack with a timestamp', signals: ['Nested start/end logs', 'Time attributed to the innermost call'] },
    dryRun: {
      input: '0:start:0, 1:start:2, 1:end:5, 0:end:6',
      steps: [
        { note: '1 starts at 2: function 0 gets 2 − 0 = 2.', state: '2 0' },
        { note: '1 ends at 5: gets 5 − 2 + 1 = 4; prev 6.', state: '2 4' },
        { note: '0 ends at 6: gets 6 − 6 + 1 = 1.', state: '3 4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Mark every time unit', idea: 'Record which function owns each unit.', code: java`
// an owner per time unit; times can reach 10^9`, tc: 'O(max time)', sc: 'O(max time)', why: 'Times are huge.' },
      { level: 'optimal', name: 'Stack with prev', idea: 'Credit the top at every event.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        long[] res = new long[n];
        int[] stack = new int[m];
        int top = 0;
        long prev = 0;
        for (int i = 0; i < m; i++) {
            String[] p = br.readLine().trim().split(":");
            int id = Integer.parseInt(p[0]);
            long t = Long.parseLong(p[2]);
            if (p[1].equals("start")) {
                if (top > 0) res[stack[top - 1]] += t - prev;
                stack[top++] = id;
                prev = t;
            } else {
                res[stack[--top]] += t - prev + 1;
                prev = t + 1;
            }
        }
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(res[i]).append(i + 1 < n ? ' ' : '\n');
        System.out.print(out);
    }
}`), tc: 'O(m)', sc: 'O(m)', why: 'Each log is handled once.', gain: 'Independent of the time values.' },
    ],
    edgeCases: ['Recursion: the same id can be on the stack several times.', 'A function that starts and ends at the same t runs 1 unit.', 'Separate top-level calls of the same function add up.'],
    related: ['a2z-valid-parentheses', 'lc-decode-string', 'lc-simplify-path'],
  },
  {
    id: 'lc-binary-tree-cameras',
    gist: 'Put cameras on nodes of a binary tree; a camera watches its parent, itself and its children. Find the fewest cameras that watch every node. Here the first line holds n (up to 1000), the second the parent of each node 0..n−1 (−1 for the root, at most two children per node).',
    example: 'A root with one child that has two children → 1 (camera on the child).',
    intuition: 'Leaves should never hold a camera: their parent covers more. Work bottom-up and give each node one of three states: needs cover, has a camera, or covered without one. If any child needs cover, place a camera here. Else if any child has a camera, this node is covered. Otherwise this node needs cover from its parent. At the end, a root that still needs cover gets a camera.',
    pattern: { name: 'Greedy post-order with three states', signals: ['Cover a tree with the fewest picks', 'Decisions depend on children'] },
    viz: 'tree-height',
    dryRun: {
      input: 'root 0 → 1 → leaves 2, 3',
      steps: [
        { note: 'Leaves 2 and 3: need cover.', state: '' },
        { note: 'Node 1 has a child needing cover: camera.', state: '1 camera' },
        { note: 'Root 0: its child has a camera, so it is covered.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset', idea: 'Check coverage for each set of nodes.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Impossible beyond tiny trees.' },
      { level: 'better', name: 'Tree DP with three values per node', idea: 'Min cameras for each state of each subtree.', code: java`
// dp[v][0..2] combined from children`, tc: 'O(n)', sc: 'O(n)', why: 'Correct, but the greedy is simpler.' },
      { level: 'optimal', name: 'Greedy states bottom-up', idea: '0 needs cover, 1 has a camera, 2 covered.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] par = new int[n];
        List<Integer>[] kids = new List[n];
        for (int i = 0; i < n; i++) kids[i] = new ArrayList<>();
        int root = 0;
        for (int i = 0; i < n; i++) { par[i] = ni(); if (par[i] == -1) root = i; else kids[par[i]].add(i); }
        int[] order = new int[n];
        int sz = 0;
        order[sz++] = root;
        for (int i = 0; i < sz; i++) for (int c : kids[order[i]]) order[sz++] = c;   // BFS order
        int[] state = new int[n];
        int cameras = 0;
        for (int i = n - 1; i >= 0; i--) {                   // children before parents
            int v = order[i];
            boolean needs = false, hasCam = false;
            for (int c : kids[v]) { if (state[c] == 0) needs = true; if (state[c] == 1) hasCam = true; }
            if (needs) { state[v] = 1; cameras++; }
            else state[v] = hasCam ? 2 : 0;
        }
        if (state[root] == 0) cameras++;
        System.out.println(cameras);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One bottom-up pass.', gain: 'No DP table.' },
    ],
    edgeCases: ['A single node needs one camera.', 'A chain of 3 needs 1; a chain of 4 needs 2.', 'Processing in reverse BFS order avoids deep recursion.'],
    related: ['a2z-burn-tree', 'a2z-max-path-sum', 'lc-collect-coins-in-a-tree'],
  },
  {
    id: 'lc-minimum-remove-to-make-valid-parentheses',
    gist: 'Remove the fewest brackets from a string of letters and brackets so the brackets are balanced. Several answers can exist; print the one you get by deleting every “)” that has no earlier “(” to match, and then every “(” left unmatched. Here the input is the string (length up to 10⁵).',
    example: 'lee(t(c)o)de) → lee(t(c)o)de. a)b(c)d → ab(c)d. ))(( → (empty).',
    intuition: 'Scan left to right with a stack of positions of open brackets. A “)” with an empty stack has nothing to match: mark it for removal. A “)” with a non-empty stack matches the top. Whatever is left on the stack at the end is an unmatched “(”: remove those too. Every removal is forced, so the count is minimal.',
    pattern: { name: 'Stack of unmatched positions', signals: ['Balance brackets with fewest edits', 'Mark, then rebuild'] },
    viz: 'stack',
    dryRun: {
      input: 'a)b(c)d',
      steps: [
        { note: '“)” at 1 with an empty stack: remove.', state: '' },
        { note: '“(” at 3 is matched by “)” at 5.', state: 'ab(c)d' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try removing k characters for k = 0, 1, …', idea: 'BFS over strings.', code: java`
// generate every string with one fewer bracket until one is valid`, tc: 'Exponential', sc: 'Exponential', why: 'Too many strings.' },
      { level: 'optimal', name: 'Stack, mark, rebuild', idea: 'Linear time.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        char[] s = br.readLine().trim().toCharArray();
        boolean[] drop = new boolean[s.length];
        int[] stack = new int[s.length];
        int top = 0;
        for (int i = 0; i < s.length; i++) {
            if (s[i] == '(') stack[top++] = i;
            else if (s[i] == ')') { if (top > 0) top--; else drop[i] = true; }
        }
        while (top > 0) drop[stack[--top]] = true;          // unmatched '('
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < s.length; i++) if (!drop[i]) sb.append(s[i]);
        System.out.println(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two passes.', gain: 'A counter-based two-pass version uses no stack array.' },
    ],
    edgeCases: ['No brackets: unchanged.', 'All removed: an empty line.', 'Letters are always kept.'],
    related: ['lc-longest-valid-parentheses', 'a2z-valid-parentheses', 'a2z-remove-outer-parentheses'],
  },
  {
    id: 'lc-rank-teams-by-votes',
    gist: 'Each voter ranks all teams (letters). Order teams by how many first-place votes they got; break ties by second-place votes, then third, and so on; if still tied, alphabetically. Here the first line holds the number of votes (up to 1000), then each vote as a string (up to 26 distinct capital letters, the same set in every vote).',
    example: 'ABC ACB ABC ACB ACB → ACB. WXYZ XYZW → XWYZ.',
    intuition: 'Build for each team a count vector: how many votes put it at position 0, 1, 2, … Then sort teams by these vectors in descending order, falling back to the letter. That comparator is exactly the rule.',
    pattern: { name: 'Count vectors and a custom comparator', signals: ['Ranking with tie-breakers', 'Lexicographic comparison of counts'] },
    dryRun: {
      input: 'ABC ACB ABC ACB ACB',
      steps: [
        { note: 'A: 5 firsts. B: 2 seconds, 3 thirds. C: 3 seconds, 2 thirds.', state: '' },
        { note: 'C beats B on second place.', state: 'ACB' },
      ],
    },
    approaches: [
      { level: 'optimal', name: 'Counts then sort', idea: 'Compare count arrays position by position.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int v = Integer.parseInt(br.readLine().trim());
        String first = br.readLine().trim();
        int k = first.length();
        int[][] cnt = new int[26][k];
        String vote = first;
        for (int i = 0; i < v; i++) {
            if (i > 0) vote = br.readLine().trim();
            for (int p = 0; p < k; p++) cnt[vote.charAt(p) - 'A'][p]++;
        }
        Character[] teams = new Character[k];
        for (int p = 0; p < k; p++) teams[p] = first.charAt(p);
        Arrays.sort(teams, (a, b) -> {
            for (int p = 0; p < k; p++)
                if (cnt[a - 'A'][p] != cnt[b - 'A'][p]) return cnt[b - 'A'][p] - cnt[a - 'A'][p];
            return a - b;
        });
        StringBuilder sb = new StringBuilder();
        for (char c : teams) sb.append(c);
        System.out.println(sb);
    }
}`), tc: 'O(v · k + k² log k)', sc: 'O(k²)', why: 'Counting plus a sort of at most 26 teams.', gain: 'The comparator does all the tie-breaking.' },
    ],
    edgeCases: ['One vote: that vote is the answer.', 'All positions tied: alphabetical order.', 'One team: just that letter.'],
    related: ['lc-group-anagrams', 'a2z-frequency-sort', 'a2z-count-frequencies'],
  },
  {
    id: 'lc-best-team-with-no-conflicts',
    gist: 'Pick players to maximise the sum of their scores, with no conflict: a younger player may not have a strictly higher score than an older one (same age is never a conflict). Here the first line holds n (up to 1000), the second the scores and the third the ages.',
    example: 'scores 1 3 5 10 15, ages 1 2 3 4 5 → 34. scores 4 5 6 5, ages 2 1 2 1 → 16.',
    intuition: 'Sort players by age, then by score. Now a valid team, read in that order, has scores that never go down. So the problem becomes “the largest sum of a non-decreasing subsequence”, the weighted cousin of Longest Increasing Subsequence.',
    pattern: { name: 'Sort, then weighted LIS', signals: ['Two attributes must agree in order', 'Choose a subset with maximum total'] },
    dryRun: {
      input: 'scores 4 5 6 5, ages 2 1 2 1',
      steps: [
        { note: 'Sorted (age, score): (1,5) (1,5) (2,4) (2,6).', state: '' },
        { note: 'Best ending at each: 5, 10, 4, 16.', state: '16' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every subset', idea: 'Check every pair for a conflict.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n²)', sc: 'O(n)', why: 'Impossible at n = 1000.' },
      { level: 'better', name: 'Sort + O(n²) DP', idea: 'dp[i] = score[i] + max dp[j] over j < i with score[j] ≤ score[i].', code: java`
for (int i = 0; i < n; i++) { dp[i] = s[i]; for (int j = 0; j < i; j++) if (s[j] <= s[i]) dp[i] = Math.max(dp[i], dp[j] + s[i]); }`, tc: 'O(n²)', sc: 'O(n)', why: 'Fine for n = 1000.' },
      { level: 'optimal', name: 'Sort + Fenwick tree of best sums by score', idea: 'Prefix maximum over scores ≤ current.', code: prog(HEAD, READ, java`
    static long[] bit;
    static void update(int i, long v) { for (; i < bit.length; i += i & -i) bit[i] = Math.max(bit[i], v); }
    static long query(int i) { long r = 0; for (; i > 0; i -= i & -i) r = Math.max(r, bit[i]); return r; }

    public static void main(String[] args) throws IOException {
        int n = ni();
        int[][] p = new int[n][2];
        int maxS = 0;
        for (int i = 0; i < n; i++) { p[i][1] = ni(); maxS = Math.max(maxS, p[i][1]); }
        for (int i = 0; i < n; i++) p[i][0] = ni();
        Arrays.sort(p, (a, b) -> a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);   // by age, then score
        bit = new long[maxS + 1];
        long best = 0;
        for (int[] x : p) {
            long cur = query(x[1]) + x[1];                     // best team whose scores are <= this one
            update(x[1], cur);
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n + n log S)', sc: 'O(S)', why: 'Each player is one query and one update.', gain: 'Scales past the O(n²) DP.' },
    ],
    edgeCases: ['Same age with different scores never conflicts; sorting by score inside an age handles it.', 'All in conflict: the best single player.', 'Scores up to 10⁶ fit the Fenwick array.'],
    related: ['a2z-lis', 'a2z-largest-divisible-subset', 'lc-russian-doll-envelopes'],
  },
];
