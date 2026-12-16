import { java } from '../../content/util';
import type { Lesson } from './types';

const READER = java`
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static int nextInt() throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + b - '0'; b = in.read(); }
        return r;
    }`;

/** CP-31, rating 1700, fourth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1700_D: Lesson[] = [
  {
    id: 'cf-1826D',
    gist: 'Pick a stretch [l, r] of sights with at least three of them. Score = the three largest beauties inside minus (r − l). Maximise it.',
    example: 'b = 5 1 4 2 3 → 8 (take 5, 1, 4: 10 − 2).',
    intuition:
      'In the best stretch, the ends are two of the three chosen sights (otherwise shrink it and lose less distance). So the three chosen are at positions i < j < k with l = i and r = k, and the score is bᵢ + bⱼ + bₖ − (k − i) = (bᵢ + i) + bⱼ + (bₖ − k). Fix the middle j: the best left part is the maximum of bᵢ + i before j, and the best right part is the maximum of bₖ − k after j. Prefix and suffix maxima give both in O(1).',
    pattern: { name: 'Fix the middle, split the cost', signals: ['Pick three indices i < j < k', 'A cost like k − i that splits into −i and +k', 'Prefix and suffix best values'] },
    dryRun: {
      input: 'b = 5 1 4 2 3 (positions 0..4)',
      steps: [
        { note: 'b + i: 5 2 6 5 7 → prefix max 5 5 6 6 7.', state: 'left' },
        { note: 'b − i: 5 0 2 −1 −1 → suffix max 5 2 2 −1 −1.', state: 'right' },
        { note: 'j = 1: 5 + 1 + 2 = 8. j = 2: 5 + 4 − 1 = 8. j = 3: 6 + 2 − 1 = 7.', state: 'best 8' },
        { note: 'Answer 8.', state: '8' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every stretch, sort it',
        idea: 'For each l and r, find the three largest and subtract the length.',
        code: java`
for (int l = 0; l < n; l++) for (int r = l + 2; r < n; r++) best = Math.max(best, top3(l, r) - (r - l));`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'n reaches 10⁵.',
      },
      {
        level: 'better',
        name: 'Every pair of ends',
        idea: 'Fix i and k as the chosen ends, keep the best middle with a running max.',
        gain: 'Uses the "ends are chosen" insight.',
        code: java`
for (int i = 0; i < n; i++) { int mid = -1; for (int k = i + 2; k < n; k++) { mid = Math.max(mid, b[k - 1]); best = Math.max(best, b[i] + mid + b[k] - (k - i)); } }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Still 10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Prefix max of b + i, suffix max of b − i',
        idea: 'For each middle j combine the best left, bⱼ and the best right.',
        gain: 'Linear.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            long[] b = new long[n];
            for (int i = 0; i < n; i++) b[i] = nextInt();
            long[] pre = new long[n], suf = new long[n];
            pre[0] = b[0];
            for (int i = 1; i < n; i++) pre[i] = Math.max(pre[i - 1], b[i] + i);
            suf[n - 1] = b[n - 1] - (n - 1);
            for (int i = n - 2; i >= 0; i--) suf[i] = Math.max(suf[i + 1], b[i] - i);
            long best = Long.MIN_VALUE;
            for (int j = 1; j < n - 1; j++) best = Math.max(best, pre[j - 1] + b[j] + suf[j + 1]);
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Three linear passes.',
      },
    ],
    edgeCases: ['n = 3: only one stretch.', 'All equal: the three must be adjacent, score 3b − 2.', 'Beauties up to 10⁸, so sums fit in long easily.'],
    related: ['cf-1798D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1792D',
    gist: 'n permutations of length m ≤ 10. The product p · q has rⱼ = q[pⱼ]. For each i, find the best "fixed prefix" length of aᵢ · aⱼ over all j.',
    example: 'For 2 4 1 3 the best partner gives beauty 1.',
    intuition:
      'r starts 1, 2, …, k exactly when q[p₁] = 1, …, q[pₖ] = k, which means p₁ = q⁻¹[1], …, pₖ = q⁻¹[k]. So the beauty of p · q is the length of the common prefix of p and the inverse of q. Store every prefix of every inverse permutation in a trie. For each p, walk its values down the trie as far as possible; the depth reached is the answer.',
    pattern: { name: 'Rewrite the condition, then prefix lookups', signals: ['"Longest matching prefix" against any of many sequences', 'Short sequences (m ≤ 10)', 'A composition that can be undone with an inverse'] },
    dryRun: {
      input: 'a₁ = 2 4 1 3, a₂ = 1 2 4 3, a₃ = 2 1 3 4',
      steps: [
        { note: 'Inverses: a₁⁻¹ = 3 1 4 2, a₂⁻¹ = 1 2 4 3, a₃⁻¹ = 2 1 3 4.', state: 'inverses' },
        { note: 'a₁ = 2 4 1 3 matches a₃⁻¹ = 2 1 … for one value: beauty 1.', state: '1' },
        { note: 'a₂ = 1 2 4 3 matches a₂⁻¹ fully: beauty 4.', state: '4' },
        { note: 'a₃ = 2 1 3 4 matches a₃⁻¹ fully: beauty 4.', state: '1 4 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair, multiply',
        idea: 'Compute aᵢ · aⱼ for all j and measure its fixed prefix.',
        code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) best[i] = Math.max(best[i], beauty(mul(a[i], a[j])));`,
        tc: 'O(n² · m)',
        sc: 'O(n · m)',
        why: '2.5 · 10¹⁰ for n = 5 · 10⁴.',
      },
      {
        level: 'better',
        name: 'Set of prefixes',
        idea: 'Put every prefix of every inverse into a hash set and test aᵢ\u2019s prefixes from longest down.',
        gain: 'O(n · m) lookups.',
        code: java`
// set.add(prefix(inv(a[j]), k)) for all j, k; then the longest k with prefix(a[i], k) in set`,
        tc: 'O(n · m²) with hashing',
        sc: 'O(n · m²)',
        why: 'Works, but building keys for every prefix costs extra.',
      },
      {
        level: 'optimal',
        name: 'Trie of inverses',
        idea: 'Insert each inverse into a trie with one child per value, then walk each aᵢ.',
        gain: 'O(n · m) total.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[][] a = new int[n][m];
            int[] child = new int[(n * m + 1) * m];
            int nodes = 1;
            int[] inv = new int[m];
            for (int i = 0; i < n; i++) {
                for (int k = 0; k < m; k++) { a[i][k] = nextInt() - 1; inv[a[i][k]] = k; }
                int cur = 0;
                for (int k = 0; k < m; k++) {
                    int c = cur * m + inv[k];
                    if (child[c] == 0) child[c] = nodes++;
                    cur = child[c];
                }
            }
            for (int i = 0; i < n; i++) {
                int cur = 0, depth = 0;
                while (depth < m && child[cur * m + a[i][depth]] != 0) { cur = child[cur * m + a[i][depth]]; depth++; }
                if (i > 0) out.append(' ');
                out.append(depth);
            }
            out.append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · m)',
        sc: 'O(n · m²)',
        why: 'At most 5 · 10⁵ trie steps.',
      },
    ],
    edgeCases: ['j may equal i: the trie holds every inverse, including aᵢ\u2019s own.', 'm = 1: every answer is 1.', 'Values are 1-based in the input; shift to 0-based for the trie.'],
    related: ['cf-1983D', '/t/trees'],
  },
  {
    id: 'cf-1777C',
    gist: 'Pick students so every topic 1..m divides at least one chosen smartness. Minimise (largest − smallest) chosen, or print −1.',
    example: 'a = 6 4 3 5 7, m = 7 → 3 (take 4 5 6 7).',
    intuition:
      'Only the smallest and largest chosen values matter, so once you pick a range of values you may as well take everyone inside it. Sort the students and slide a window: add a student by marking every divisor of their value that is ≤ m, and remove one by unmarking. Keep a count of how many topics are covered. For each right end, shrink from the left while everything stays covered and record the spread. Each value has few divisors, so precomputing divisor lists keeps every step cheap.',
    pattern: { name: 'Two pointers over sorted values with a coverage count', signals: ['Minimise max − min of a chosen set', 'A "covers all of 1..m" condition', 'Adding more elements never hurts coverage'] },
    dryRun: {
      input: 'a = 6 4 3 5 7 sorted to 3 4 5 6 7, m = 7',
      steps: [
        { note: 'Add 3..7: topics 1, 3, 2, 4, 5, 6, 7 are all covered when the window is 3..7.', state: 'covered 7/7, spread 4' },
        { note: 'Drop 3: topic 3 is still covered by 6. Spread 7 − 4 = 3.', state: 'spread 3' },
        { note: 'Drop 4: topic 4 is lost.', state: 'stop' },
        { note: 'Best spread 3.', state: 'answer 3' },
      ],
    },
    viz: 'window',
    approaches: [
      {
        level: 'brute',
        name: 'Every subset',
        idea: 'Check coverage for each subset.',
        code: java`
// for each subset: covers all topics? keep min spread`,
        tc: 'O(2ⁿ · m)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'better',
        name: 'Every pair of ends',
        idea: 'Sort, fix l, extend r until covered.',
        gain: 'Uses "take everyone in between".',
        code: java`
for (int l = 0; l < n; l++) { clear(); for (int r = l; r < n; r++) { add(a[r]); if (covered == m) { best = min(best, a[r] - a[l]); break; } } }`,
        tc: 'O(n² · d)',
        sc: 'O(m)',
        why: 'Restarting for each l repeats work.',
      },
      {
        level: 'optimal',
        name: 'Sliding window with divisor lists',
        idea: 'One left and one right pointer, add and remove divisors ≤ m, track the number of covered topics.',
        gain: 'Each student enters and leaves once.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        final int MAX = 100000;
        int[] cntDiv = new int[MAX + 1];
        for (int d = 1; d <= MAX; d++) for (int x = d; x <= MAX; x += d) cntDiv[x]++;
        int[] start = new int[MAX + 2];
        for (int x = 1; x <= MAX; x++) start[x + 1] = start[x] + cntDiv[x];
        int[] divs = new int[start[MAX + 1]], fill = new int[MAX + 1];
        for (int d = 1; d <= MAX; d++) for (int x = d; x <= MAX; x += d) divs[start[x] + fill[x]++] = d;
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), m = nextInt();
            int[] a = new int[n];
            for (int i = 0; i < n; i++) a[i] = nextInt();
            Arrays.sort(a);
            int[] cnt = new int[m + 1];
            int covered = 0, l = 0, best = -1;
            for (int r = 0; r < n; r++) {
                for (int k = start[a[r]]; k < start[a[r] + 1] && divs[k] <= m; k++)
                    if (cnt[divs[k]]++ == 0) covered++;
                while (covered == m) {
                    int spread = a[r] - a[l];
                    if (best == -1 || spread < best) best = spread;
                    for (int k = start[a[l]]; k < start[a[l] + 1] && divs[k] <= m; k++)
                        if (--cnt[divs[k]] == 0) covered--;
                    l++;
                }
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(MAX log MAX + n · d)',
        sc: 'O(MAX log MAX)',
        why: 'd, the number of divisors, is at most 128 here.',
      },
    ],
    edgeCases: ['A topic no one divides (like m larger than every value): answer −1.', 'm = 1: any single student works, answer 0.', 'Divisor lists come out sorted, so the loop can stop at the first divisor above m.'],
    related: ['cf-1833F', '/t/sliding-window'],
  },
  {
    id: 'cf-1760G',
    gist: 'Walk a weighted tree from a, XOR-ing edge weights into x. You may step onto b only if x becomes 0 there. You may teleport once to any vertex except b. Can you reach b?',
    example: 'Sample 1 → YES.',
    intuition:
      'The value of x on arrival at b depends only on two paths: the part walked from a before teleporting, and the part walked to b after it. Let A be the set of XOR values of paths from a to vertices reachable without entering b (including 0 at a). Let B(v) be the XOR of the path from v to b. Walking a → u, teleporting to v and walking to b ends with x = (a→u) ⊕ B(v), which is 0 exactly when B(v) is in A. So compute A with one DFS from a that refuses to enter b, compute B with a DFS from b, and check every v ≠ b. Not teleporting is covered too: it is the case v = u.',
    pattern: { name: 'Meet in the middle on path XORs', signals: ['XOR along tree paths', 'One free jump splits the route into two halves', 'Match a value from one side with a value from the other'] },
    dryRun: {
      input: 'Edges 1–3 (1), 2–3 (2), 4–3 (3), 3–5 (1); a = 1, b = 4',
      steps: [
        { note: 'From a = 1 without entering 4: x at 1 = 0, at 3 = 1, at 2 = 3, at 5 = 0.', state: 'A = {0, 1, 3}' },
        { note: 'From b = 4: B(3) = 3, B(1) = 2, B(2) = 1, B(5) = 2.', state: 'B values' },
        { note: 'B(3) = 3 is in A (walk 1 → 3 → 2, then teleport to 3).', state: 'match' },
        { note: 'Answer YES.', state: 'YES' },
      ],
    },
    viz: 'traversal',
    approaches: [
      {
        level: 'brute',
        name: 'Search over (vertex, x, used teleport)',
        idea: 'Explore every walk state.',
        code: java`
// BFS over (vertex, x, usedTeleport); x can take many values`,
        tc: 'Huge',
        sc: 'Huge',
        why: 'x can be any of up to 2³⁰ values.',
      },
      {
        level: 'better',
        name: 'Try every teleport target',
        idea: 'For each v, walk from v to b and compare with the values reachable from a.',
        gain: 'Fixes x on both halves.',
        code: java`
for (int v = 1; v <= n; v++) if (v != b && A.contains(pathXor(v, b))) return true;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'pathXor per vertex costs O(n).',
      },
      {
        level: 'optimal',
        name: 'Two DFS passes and a hash set',
        idea: 'One pass from a (blocked at b) fills the set; one pass from b gives every B(v) at once.',
        gain: 'Linear.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt(), a = nextInt(), b = nextInt();
            int[] head = new int[n + 1], nxt = new int[2 * n], to = new int[2 * n], w = new int[2 * n];
            Arrays.fill(head, -1);
            for (int i = 0, e = 0; i < n - 1; i++) {
                int u = nextInt(), v = nextInt(), c = nextInt();
                to[e] = v; w[e] = c; nxt[e] = head[u]; head[u] = e++;
                to[e] = u; w[e] = c; nxt[e] = head[v]; head[v] = e++;
            }
            HashSet<Integer> seen = new HashSet<>();
            int[] stack = new int[n], par = new int[n + 1], val = new int[n + 1];
            int sp = 0;
            stack[sp++] = a; par[a] = 0; val[a] = 0;
            while (sp > 0) {
                int x = stack[--sp];
                seen.add(val[x]);
                for (int e = head[x]; e != -1; e = nxt[e]) {
                    int y = to[e];
                    if (y == par[x] || y == b) continue;
                    par[y] = x; val[y] = val[x] ^ w[e]; stack[sp++] = y;
                }
            }
            boolean ok = false;
            sp = 0;
            stack[sp++] = b; par[b] = 0; val[b] = 0;
            while (sp > 0 && !ok) {
                int x = stack[--sp];
                if (x != b && seen.contains(val[x])) ok = true;
                for (int e = head[x]; e != -1; e = nxt[e]) {
                    int y = to[e];
                    if (y == par[x]) continue;
                    par[y] = x; val[y] = val[x] ^ w[e]; stack[sp++] = y;
                }
            }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two traversals and expected O(1) set operations.',
      },
    ],
    edgeCases: ['Teleporting onto b itself is not allowed, so v = b is skipped.', 'The walk from a must not pass through b early, so the first DFS treats b as a wall.', 'Use iterative DFS: the tree can be a long path.'],
    related: ['cf-1879D', 'cf-1336A', '/t/trees'],
  },
  {
    id: 'cf-1735D',
    gist: 'Cards have k features with values 0, 1, 2. Three cards form a set if each feature is all-same or all-different. Count groups of five cards that contain more than one set.',
    example: 'All 9 cards with k = 2 → 54.',
    intuition:
      'Two sets inside five cards must share exactly one card (sharing two would force the third to match too). So a meta-set is a card c plus two sets through c that use the other four cards. If c lies in s sets, there are C(s, 2) ways to pick two of them, and different c never give the same five cards. For the counting: in each feature, three values are all-same or all-different exactly when their sum is 0 mod 3, so two cards fix the third card. Loop over pairs, look up the third card in a hash map, and add 1 to that third card\u2019s set count. Each set is found once from each of its three pairs, so each card ends up counted once per set it is in.',
    pattern: { name: 'Count around a shared centre', signals: ['Two structures that must overlap in exactly one element', 'Two items determine the third', 'n up to about 1000, so O(n²) pairs is fine'] },
    dryRun: {
      input: 'Sample 2: seven cards, k = 4',
      steps: [
        { note: '0000 is in three sets: with 0001+0002, 0010+0020, 0100+0200.', state: 's(0000) = 3' },
        { note: 'Every other card is in exactly one set.', state: 's = 1 elsewhere' },
        { note: 'C(3, 2) = 3 meta-sets centred on 0000; C(1, 2) = 0 for the rest.', state: '3 + 0' },
        { note: 'Answer 3.', state: 'answer 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every group of five',
        idea: 'Check all ten triples inside each group of five.',
        code: java`
// for each 5-subset: count triples that are sets; > 1 → meta-set`,
        tc: 'O(n⁵ · k)',
        sc: 'O(1)',
        why: '8 · 10¹⁴ groups for n = 1000.',
      },
      {
        level: 'better',
        name: 'Count sets per card with triple loops',
        idea: 'Use the shared-centre formula, but find sets by checking every triple.',
        gain: 'Removes the fifth loop.',
        code: java`
for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) for (int l = j + 1; l < n; l++) if (isSet(i, j, l)) { s[i]++; s[j]++; s[l]++; }`,
        tc: 'O(n³ · k)',
        sc: 'O(n)',
        why: '3 · 10⁹ steps.',
      },
      {
        level: 'optimal',
        name: 'Pairs plus a hash lookup',
        idea: 'For each pair compute the forced third card as a base-3 number and look it up.',
        gain: 'O(n² · k).',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        int[][] c = new int[n][k];
        HashMap<Long, Integer> index = new HashMap<>();
        for (int i = 0; i < n; i++) {
            long code = 0;
            for (int f = 0; f < k; f++) { c[i][f] = nextInt(); code = code * 3 + c[i][f]; }
            index.put(code, i);
        }
        long[] sets = new long[n];
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                long code = 0;
                for (int f = 0; f < k; f++) code = code * 3 + (6 - c[i][f] - c[j][f]) % 3;
                Integer third = index.get(code);
                if (third != null) sets[third]++;
            }
        long ans = 0;
        for (int i = 0; i < n; i++) ans += sets[i] * (sets[i] - 1) / 2;
        System.out.println(ans);
    }
}`,
        tc: 'O(n² · k)',
        sc: 'O(n · k)',
        why: '10⁷ steps for n = 1000, k = 20.',
      },
    ],
    edgeCases: ['Fewer than five cards: answer 0.', '3²⁰ is about 3.5 · 10⁹, so the card code needs a long.', '(6 − x − y) % 3 gives the missing value and stays non-negative.'],
    related: ['cses-1640', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1731C',
    gist: 'Count subarrays whose XOR has an even number of divisors (0 counts as odd).',
    example: 'a = 3 1 2 → 4.',
    intuition:
      'A number has an odd number of divisors exactly when it is a perfect square, because divisors pair up as d and x / d except when d = √x. So count all subarrays and subtract those whose XOR is a perfect square (0 included). With prefix XORs, a subarray ending at j has XOR pⱼ ⊕ pᵢ, which equals a square s when pᵢ = pⱼ ⊕ s. Values are at most n, so every XOR is below the next power of two above n, and there are only about √(2n) squares to try. For each j, add up how many earlier prefixes equal pⱼ ⊕ s for each square s.',
    pattern: { name: 'Count by complement + prefix XOR lookups', signals: ['"Even number of divisors" (squares are the exception)', 'Subarray XOR equals one of a few targets', 'Values bounded by n'] },
    dryRun: {
      input: 'a = 3 1 2',
      steps: [
        { note: 'Prefix XORs: 0, 3, 2, 0. There are 6 subarrays.', state: 'p = 0 3 2 0' },
        { note: 'Squares below 4: 0 and 1.', state: 'targets 0, 1' },
        { note: 'j = 1 (p 3): needs 3 or 2 earlier, none. j = 2 (p 2): needs 2 or 3 → p₁ = 3 ✓. j = 3 (p 0): needs 0 or 1 → p₀ = 0 ✓.', state: '2 square subarrays' },
        { note: 'Answer 6 − 2 = 4.', state: 'answer 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray, count divisors',
        idea: 'Compute each XOR and count its divisors.',
        code: java`
for (int i = 0; i < n; i++) { int x = 0; for (int j = i; j < n; j++) { x ^= a[j]; if (x != 0 && !isSquare(x)) ans++; } }`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: '4 · 10¹⁰ for n = 2 · 10⁵.',
      },
      {
        level: 'better',
        name: 'Prefix counts, every possible value',
        idea: 'For each j, count earlier prefixes whose XOR with pⱼ is a non-square.',
        gain: 'Prefix XOR idea.',
        code: java`
// for each j, loop over all values v < 2^k and add cnt[v] if (v ^ p[j]) is not a square`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Most values are non-squares, so counting them directly is slow.',
      },
      {
        level: 'optimal',
        name: 'Subtract the square cases',
        idea: 'Total n(n + 1)/2 minus Σ over j and squares s of cnt[pⱼ ⊕ s].',
        gain: 'Only √(2n) targets per position.',
        code: java`
import java.io.*;

public class Main {
${READER}

    public static void main(String[] args) throws IOException {
        int t = nextInt();
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = nextInt();
            int size = 1;
            while (size <= n) size <<= 1;
            int[] cnt = new int[size];
            int squares = 0;
            while ((long) squares * squares < size) squares++;
            cnt[0] = 1;
            int p = 0;
            long bad = 0;
            for (int j = 0; j < n; j++) {
                p ^= nextInt();
                for (int s = 0; s < squares; s++) bad += cnt[p ^ (s * s)];
                cnt[p]++;
            }
            long total = (long) n * (n + 1) / 2;
            out.append(total - bad).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n √n)',
        sc: 'O(n)',
        why: 'About 10⁸ simple steps at the limit, inside 2.5 seconds.',
      },
    ],
    edgeCases: ['XOR 0 counts as odd, so it is removed with the squares.', 'All equal and n even: many zero XORs.', 'The answer can reach 2 · 10¹⁰, so use long.'],
    related: ['cf-1879D', 'cses-1660', '/t/arrays-hashing'],
  },
];
