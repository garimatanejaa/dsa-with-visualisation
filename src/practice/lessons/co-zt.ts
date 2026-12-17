import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

/** Most-asked company problems, batch ZT. */
export const CO_ZT: Lesson[] = [
  {
    id: 'lc-design-file-system',
    gist: 'Build a tiny file system. "create path value" adds a path like /a/b only if /a already exists and /a/b does not, and prints true or false. "get path" prints the stored value, or −1. Input: q, then q commands.',
    example: 'create /leet 1 → true; create /leet/code 2 → true; get /leet/code → 2; create /c/d 1 → false; get /c → −1.',
    intuition: 'A path’s parent is everything before its last slash. So a hash map from full path to value answers both questions directly: create checks that the parent is in the map (or is the root) and the path is not.',
    pattern: { name: 'Hash map keyed by full path', signals: ['Look-ups by exact string', 'A parent rule that is just a prefix'] },
    dryRun: {
      input: 'create /leet 1, create /leet/code 2, create /c/d 1',
      steps: [
        { note: '/leet: parent is the root, path is new. Store 1.', state: 'true' },
        { note: '/leet/code: parent /leet exists. Store 2.', state: 'true' },
        { note: '/c/d: parent /c is missing.', state: 'false' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Trie of path parts', idea: 'Split on "/" and walk a trie, creating the last node only.', code: java`
// O(parts) per call, more code`, tc: 'O(L) per call', sc: 'O(total L)', why: 'Works, but splitting and walking adds code for no speed gain here.' },
      { level: 'optimal', name: 'Map plus parent check', idea: 'parent = path up to the last "/". Create needs parent present (or empty) and path absent.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        HashMap<String, Integer> map = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String[] p = br.readLine().trim().split(" ");
            if (p[0].equals("create")) {
                String path = p[1];
                String parent = path.substring(0, path.lastIndexOf('/'));
                boolean ok = !path.equals("/") && !map.containsKey(path) && (parent.isEmpty() || map.containsKey(parent));
                if (ok) map.put(path, Integer.parseInt(p[2]));
                sb.append(ok).append('\n');
            } else {
                sb.append(map.getOrDefault(p[1], -1)).append('\n');
            }
        }
        System.out.print(sb);
    }
}`), tc: 'O(L) per call', sc: 'O(total L)', why: 'Hashing the path costs its length, and nothing else is needed.', gain: 'One map, no tree to maintain.' },
    ],
    edgeCases: ['Creating a path that already exists returns false and keeps the old value.', 'A top-level path like /a has the root as its parent.', 'get on a missing path prints −1.'],
    related: ['a2z-trie', 'a2z-lru-cache', 'a2z-longest-common-prefix'],
  },
  {
    id: 'lc-find-the-minimum-amount-of-time-to-brew-potions',
    gist: 'n wizards brew m potions in order. Wizard i takes skill[i] × mana[j] on potion j, and a potion must pass straight from one wizard to the next with no waiting. Each wizard handles one potion at a time. Print the time the last potion is finished. n, m up to 5000.',
    example: 'skill 1 5 2 4, mana 5 1 4 2 → 110. skill 1 1 1, mana 1 1 1 → 5. skill 1 2 3 4, mana 1 2 → 21.',
    intuition: 'Since a potion never waits, choosing its start time s fixes every step: wizard i starts it at s + (sum of skill before i) × mana[j]. Each wizard must have finished the previous potion by then. So s is the smallest value that clears every wizard, and the finish times for the next round follow from s.',
    pattern: { name: 'Pick the start, the rest follows', signals: ['A chain that cannot pause', 'Each stage busy with one item'] },
    dryRun: {
      input: 'skill 1 1 1, mana 1 1 1',
      steps: [
        { note: 'Potion 0 starts at 0: wizards finish at 1, 2, 3.', state: 'done 1 2 3' },
        { note: 'Potion 1: wizard i starts at s + i. Need s ≥ 1, s + 1 ≥ 2, s + 2 ≥ 3, so s = 1.', state: 'done 2 3 4' },
        { note: 'Potion 2: s = 2, last wizard finishes at 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try start times one by one', idea: 'Increase s until no wizard is still busy.', code: java`
// may try huge numbers of s`, tc: 'O(answer · n)', sc: 'O(n)', why: 'Times reach 10¹³, far too many to try.' },
      { level: 'optimal', name: 'Forward then backward pass', idea: 'Forward: t = max(t, done[i]) + skill[i] × mana[j]. That t is the last wizard’s finish. Backward: done[i − 1] = done[i] − skill[i] × mana[j].', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] skill = new long[n];
        for (int i = 0; i < n; i++) skill[i] = ni();
        long[] mana = new long[m];
        for (int j = 0; j < m; j++) mana[j] = ni();
        long[] done = new long[n];
        for (int j = 0; j < m; j++) {
            long t = 0;
            for (int i = 0; i < n; i++) t = Math.max(t, done[i]) + skill[i] * mana[j];
            done[n - 1] = t;
            for (int i = n - 1; i > 0; i--) done[i - 1] = done[i] - skill[i] * mana[j];
        }
        System.out.println(done[n - 1]);
    }
}`), tc: 'O(n · m)', sc: 'O(n)', why: 'The forward pass finds the tightest wizard. The backward pass rebuilds every finish time from the last one.', gain: 'Each potion costs two passes instead of a search over start times.' },
    ],
    edgeCases: ['One wizard: the answer is skill × total mana.', 'Products reach 10⁸ and sums 10¹³, so use long.', 'The forward t alone gives a too-early finish for the middle wizards; the backward pass fixes them.'],
    related: ['a2z-frog-jump', 'a2z-merge-intervals', 'a2z-book-allocation'],
  },
  {
    id: 'lc-maximum-number-of-upgradable-servers',
    gist: 'For each data center you know count servers, the price to upgrade one, the price you get for selling one, and the money you start with. Selling some servers raises money; you then upgrade as many of the rest as you can. Print the most upgraded servers for each centre. n up to 10⁵.',
    example: 'count 4 3, upgrade 3 5, sell 4 2, money 8 9 → 3 2. count 1, upgrade 2, sell 1, money 1 → 0.',
    intuition: 'If you sell x servers, you can upgrade the other count − x when (count − x) × upgrade ≤ money + x × sell. Rearranged, x ≥ (count × upgrade − money) / (upgrade + sell). So sell the smallest such x, rounded up, and upgrade the rest.',
    pattern: { name: 'Solve the inequality directly', signals: ['One unknown', 'Condition is linear in it'] },
    dryRun: {
      input: 'count 4, upgrade 3, sell 4, money 8',
      steps: [
        { note: 'Shortfall without selling: 4 × 3 − 8 = 4.', state: 'need 4' },
        { note: 'Each sale closes 3 + 4 = 7 of it, so sell ⌈4 / 7⌉ = 1.', state: 'x 1' },
        { note: 'Upgrade the other 3: cost 9 ≤ 8 + 4.', state: '3' },
      ],
    },
    approaches: [
      { level: 'better', name: 'Binary search on x', idea: 'The condition gets easier as x grows, so search the smallest x that works.', code: java`
// O(log count) per centre`, tc: 'O(n log C)', sc: 'O(n)', why: 'Correct, but the inequality can be solved in one step.' },
      { level: 'optimal', name: 'Closed form', idea: 'x = ceil(max(0, count × upgrade − money) / (upgrade + sell)), capped at count. Answer count − x.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] c = new long[n], u = new long[n], s = new long[n], mo = new long[n];
        for (int i = 0; i < n; i++) c[i] = ni();
        for (int i = 0; i < n; i++) u[i] = ni();
        for (int i = 0; i < n; i++) s[i] = ni();
        for (int i = 0; i < n; i++) mo[i] = ni();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            long need = Math.max(0, c[i] * u[i] - mo[i]);
            long x = (need + u[i] + s[i] - 1) / (u[i] + s[i]);
            sb.append(Math.max(0, c[i] - Math.min(x, c[i]))).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(sb);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'One division per centre.', gain: 'No search at all.' },
    ],
    edgeCases: ['Enough money already: sell nothing, upgrade everything.', 'count × upgrade reaches 10¹⁰, so use long.', 'The answer never goes below 0.'],
    related: ['a2z-koko-bananas', 'a2z-floor-ceil', 'a2z-aggressive-cows'],
  },
  {
    id: 'lc-find-the-largest-area-of-square-inside-two-rectangles',
    gist: 'You get n axis-aligned rectangles, each by its bottom-left and top-right corners. Print the largest area of a square that fits inside the overlap of some pair of rectangles, or 0. Input: n, then n lines x1 y1 x2 y2. n up to 1000.',
    example: '(1,1)-(3,3), (2,2)-(4,4), (3,1)-(6,6) → 1. (1,1)-(5,5), (1,3)-(5,7), (1,5)-(5,9) → 4.',
    intuition: 'Two rectangles overlap in another rectangle: left edge is the larger left, right edge the smaller right, same for top and bottom. The biggest square inside has side min(width, height). Try every pair.',
    pattern: { name: 'Pairwise intersection', signals: ['Small n', 'Two axis-aligned boxes'] },
    dryRun: {
      input: '(1,1)-(5,5) and (1,3)-(5,7)',
      steps: [
        { note: 'Overlap x from max(1,1) = 1 to min(5,5) = 5, width 4.', state: 'w 4' },
        { note: 'Overlap y from 3 to 5, height 2.', state: 'h 2' },
        { note: 'Side min(4, 2) = 2, area 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Grid scan', idea: 'Mark cells covered twice and search for squares.', code: java`
// coordinates up to 10⁷`, tc: 'O(area)', sc: 'O(area)', why: 'Coordinates are huge.' },
      { level: 'optimal', name: 'All pairs, O(1) each', idea: 'For each pair, side = min(min(x2) − max(x1), min(y2) − max(y1)); keep the largest positive side.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] x1 = new long[n], y1 = new long[n], x2 = new long[n], y2 = new long[n];
        for (int i = 0; i < n; i++) { x1[i] = ni(); y1[i] = ni(); x2[i] = ni(); y2[i] = ni(); }
        long best = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) {
                long w = Math.min(x2[i], x2[j]) - Math.max(x1[i], x1[j]);
                long h = Math.min(y2[i], y2[j]) - Math.max(y1[i], y1[j]);
                best = Math.max(best, Math.min(w, h));
            }
        System.out.println(best * best);
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: '5 · 10⁵ pairs, each in constant time.', gain: 'Geometry replaces any grid work.' },
    ],
    edgeCases: ['Touching rectangles give width or height 0, so area 0.', 'Side² reaches 10¹⁴, so use long.', 'Only pairs count, not overlaps of three.'],
    related: ['a2z-merge-intervals', 'a2z-maximal-rectangle', 'a2z-insert-interval'],
  },
  {
    id: 'lc-minimum-sensors-to-cover-grid',
    gist: 'An n × m grid must be watched by sensors. A sensor at a cell covers every cell within k steps in both row and column (a square of side 2k + 1). Print the fewest sensors needed. n, m, k up to 10³.',
    example: 'n 5, m 5, k 1 → 4. n 2, m 2, k 2 → 1.',
    intuition: 'Rows and columns split apart. In one row, a sensor covers 2k + 1 columns, so you need ⌈m / (2k + 1)⌉ of them. The same holds for rows, and laying the sensors out as a grid achieves the product. It is also the least possible: cells spaced 2k + 1 apart each need their own sensor.',
    pattern: { name: 'Split into two 1D problems', signals: ['Coverage is a square', 'Rows and columns act independently'] },
    dryRun: {
      input: 'n 5, m 5, k 1',
      steps: [
        { note: 'Side of coverage 3. Rows: ⌈5 / 3⌉ = 2. Columns: 2.', state: '2 × 2' },
        { note: 'Sensors at rows 1, 4 and columns 1, 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Greedy placement on the grid', idea: 'Scan cells; when one is uncovered, place a sensor k down and k right of it.', code: java`
// O(nm · k²) marking`, tc: 'O(nm · k²)', sc: 'O(nm)', why: 'Gives the same count, much slower.' },
      { level: 'optimal', name: 'Product of two ceilings', idea: '⌈n / (2k + 1)⌉ × ⌈m / (2k + 1)⌉.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        long n = ni(), m = ni(), k = ni();
        long s = 2 * k + 1;
        System.out.println(((n + s - 1) / s) * ((m + s - 1) / s));
    }
}`), tc: 'O(1)', sc: 'O(1)', why: 'Two divisions.', gain: 'The lower bound and the layout meet, so no search is needed.' },
    ],
    edgeCases: ['k = 0: every cell needs its own sensor.', 'k large enough: one sensor covers all.', 'Coverage past the edge is simply wasted.'],
    related: ['a2z-floor-ceil', 'a2z-min-coins-greedy', 'a2z-assign-cookies'],
  },
  {
    id: 'lc-choose-numbers-from-two-arrays-in-range',
    gist: 'Two arrays of length n (up to 100, values up to 100). For a range [l, r], pick for each index either nums1[i] or nums2[i]. The choice is balanced if the picks from nums1 sum to the same as the picks from nums2. Count all (range, choice) pairs that are balanced, modulo 10⁹ + 7.',
    example: 'nums1 1 2 5, nums2 2 6 3 → 3. nums1 0 1, nums2 1 0 → 4.',
    intuition: 'Keep one running difference: + nums1[i] when you pick from nums1, − nums2[i] when you pick from nums2. A choice is balanced when the difference is 0. Let ways[d] count choices for ranges that end at the current index with difference d. Moving to index i, each old way (and a fresh range starting at i) splits into two.',
    pattern: { name: 'DP over a running difference', signals: ['Pick one of two per index', 'Count subarrays with a zero sum'] },
    dryRun: {
      input: 'nums1 0 1, nums2 1 0',
      steps: [
        { note: 'Index 0: fresh range gives d = +0 or −1.', state: 'zeros 1' },
        { note: 'Index 1: the carried {0: 1, −1: 1} plus a fresh start at 0 gives {0: 2, −1: 1}. Pick 1 from nums1 (+1) or 0 from nums2 (−0).', state: 'zeros: 0 − 0 twice, −1 + 1 once' },
        { note: 'Three new balanced ways, total 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every range, every choice', idea: 'Enumerate 2^(r − l + 1) choices per range.', code: java`
// exponential`, tc: 'O(n² · 2ⁿ)', sc: 'O(n)', why: 'Hopeless past about 20.' },
      { level: 'optimal', name: 'Ways by difference', idea: 'next[d + a] += cur[d] + start, next[d − b] += cur[d] + start, then add next[0] to the answer.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        final long MOD = 1_000_000_007L;
        int n = ni();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        for (int i = 0; i < n; i++) b[i] = ni();
        int off = 0;
        for (int i = 0; i < n; i++) off += Math.max(a[i], b[i]);
        int w = 2 * off + 1;
        long[] cur = new long[w];
        long ans = 0;
        for (int i = 0; i < n; i++) {
            long[] nx = new long[w];
            cur[off] = (cur[off] + 1) % MOD;
            for (int d = 0; d < w; d++) {
                if (cur[d] == 0) continue;
                if (d + a[i] < w) nx[d + a[i]] = (nx[d + a[i]] + cur[d]) % MOD;
                if (d - b[i] >= 0) nx[d - b[i]] = (nx[d - b[i]] + cur[d]) % MOD;
            }
            ans = (ans + nx[off]) % MOD;
            cur = nx;
        }
        System.out.println(ans);
    }
}`), tc: 'O(n · S)', sc: 'O(S)', why: 'S is at most 2 · 10⁴, so about 2 · 10⁶ steps.', gain: 'Ranges ending at the same index share one table, and a fresh start is just +1 at difference 0.' },
    ],
    edgeCases: ['Zeros count: picking a 0 still makes a different choice.', 'Ranges, not subsequences: each must be contiguous.', 'Take the modulo at every add.'],
    related: ['a2z-target-sum', 'a2z-count-subsets-sum-k', 'a2z-subarray-sum-k'],
  },
  {
    id: 'lc-maximize-the-minimum-game-score',
    gist: 'You stand just left of index 0 of points. Each move steps one place left or right inside the array and adds points[i] to gameScore[i] for the cell you land on. With at most m moves, print the largest possible value of the smallest gameScore. n up to 5 · 10⁴, m up to 10⁹.',
    example: 'points 2 4, m 3 → 4. points 1 2 3, m 5 → 2.',
    intuition: 'Guess the answer X. Then cell i needs ⌈X / points[i]⌉ visits. Walk left to right: stepping into i is one visit; any visits still missing come from bouncing i → i+1 → i, which costs 2 moves per visit and also gives i+1 free visits. If the moves fit in m, X works. Bigger X only needs more moves, so binary search X.',
    pattern: { name: 'Binary search on the answer plus greedy check', signals: ['Maximise a minimum', 'Feasibility is monotone'] },
    viz: 'binary',
    dryRun: {
      input: 'points 2 4, m 3, try X = 4',
      steps: [
        { note: 'Cell 0 needs 2 visits: step in (1 move), bounce once (2 moves).', state: 'moves 3, cell 1 has 1 visit' },
        { note: 'Cell 1 needs 1 visit and already has it, and it is the last cell.', state: 'fits' },
        { note: 'X = 5 would need 3 visits at cell 0, so 5 moves: too many.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Search every walk', idea: 'Try every left/right sequence of up to m moves.', code: java`
// 2^m walks`, tc: 'O(2^m)', sc: 'O(m)', why: 'm is up to 10⁹.' },
      { level: 'optimal', name: 'Binary search with a greedy check', idea: 'For X, sweep i: k = need − carried visits; at the last cell skip if k ≤ 0, else k = max(k, 1), moves += 2k − 1, carry k − 1.', code: prog(HEAD, READ, java`
    static int n;
    static long m;
    static long[] p;

    static boolean ok(long x) {
        long moves = 0, carry = 0;
        for (int i = 0; i < n; i++) {
            long k = (x + p[i] - 1) / p[i] - carry;
            if (i == n - 1 && k <= 0) break;
            k = Math.max(k, 1);
            moves += 2 * k - 1;
            carry = k - 1;
            if (moves > m) return false;
        }
        return true;
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        m = ni();
        p = new long[n];
        long mx = 0;
        for (int i = 0; i < n; i++) { p[i] = ni(); mx = Math.max(mx, p[i]); }
        long lo = 0, hi = (m + 1) / 2 * mx + 1;
        while (hi - lo > 1) {
            long mid = lo + (hi - lo) / 2;
            if (ok(mid)) lo = mid; else hi = mid;
        }
        System.out.println(lo);
    }
}`), tc: 'O(n log(m · max))', sc: 'O(n)', why: 'About 50 checks, each a linear sweep.', gain: 'From walks to a single number to guess.' },
    ],
    edgeCases: ['Moving into a cell you do not need still costs a move.', 'The last cell is skipped if bounces already filled it.', 'Stop a check early once moves pass m to avoid overflow.'],
    related: ['a2z-koko-bananas', 'a2z-aggressive-cows', 'a2z-book-allocation'],
  },
  {
    id: 'lc-minimum-number-of-valid-strings-to-form-target-i',
    gist: 'A string is valid if it is a prefix of some word in a list. Print the fewest valid strings whose concatenation is target, or −1. Input: w, then w words (one per line), then target. Total word length up to 10⁵, target up to 5000.',
    example: 'words abc, aaaaa, bcdef; target aabcdabc → 3 (aa + bcd + abc). words abababab, ab; target ababaababa → 2. words abcdef; target xyz → −1.',
    intuition: 'Put all words in a trie. From any position i in target, walking down the trie along target shows every valid piece that starts at i: each trie node reached is a valid prefix. So dp[i] = fewest pieces for target[i…], and dp[i] = 1 + min over all reachable ends j of dp[j].',
    pattern: { name: 'Trie plus DP over positions', signals: ['Pieces must be prefixes of a dictionary', 'Minimise pieces to build a string'] },
    dryRun: {
      input: 'words abc, aaaaa, bcdef; target aabcdabc',
      steps: [
        { note: 'From the end: "abc" at 5 is a prefix of abc, so dp[5] = 1.', state: 'dp[5] 1' },
        { note: 'At 2: "bcd" (prefix of bcdef) reaches 5, so dp[2] = 2.', state: 'dp[2] 2' },
        { note: 'At 0: "aa" (prefix of aaaaa) reaches 2, so dp[0] = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Check each substring against every word', idea: 'For each i and j, test whether target[i…j] starts some word.', code: java`
// O(T² · W)`, tc: 'O(T² · total)', sc: 'O(T)', why: 'Each check scans all words.' },
      { level: 'optimal', name: 'Walk the trie from each position', idea: 'Right to left, walk the trie along target from i; every node reached gives a candidate dp[j] + 1.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int w = Integer.parseInt(br.readLine().trim());
        int cap = 2;
        String[] words = new String[w];
        for (int i = 0; i < w; i++) { words[i] = br.readLine().trim(); cap += words[i].length(); }
        String t = br.readLine().trim();
        int[][] ch = new int[26][cap];
        int cnt = 1;
        for (String s : words) {
            int u = 0;
            for (int i = 0; i < s.length(); i++) {
                int c = s.charAt(i) - 'a';
                if (ch[c][u] == 0) ch[c][u] = cnt++;
                u = ch[c][u];
            }
        }
        int n = t.length();
        final int INF = Integer.MAX_VALUE / 2;
        int[] dp = new int[n + 1];
        Arrays.fill(dp, INF);
        dp[n] = 0;
        for (int i = n - 1; i >= 0; i--) {
            int u = 0;
            for (int j = i; j < n; j++) {
                u = ch[t.charAt(j) - 'a'][u];
                if (u == 0) break;
                dp[i] = Math.min(dp[i], dp[j + 1] + 1);
            }
        }
        System.out.println(dp[0] >= INF ? -1 : dp[0]);
    }
}`), tc: 'O(T · L)', sc: 'O(total + T)', why: 'From each position the walk is at most the longest word, and it stops as soon as no word continues.', gain: 'One trie answers all prefix checks at once.' },
    ],
    edgeCases: ['A target letter that starts no word gives −1.', 'Shorter pieces are allowed: any prefix counts, not only whole words.', 'Node 0 is the root, so a 0 child means “no edge”.'],
    related: ['a2z-trie', 'a2z-word-break', 'a2z-trie-ii'],
  },
];
