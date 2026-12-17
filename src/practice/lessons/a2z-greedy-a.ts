import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

export const A2Z_GREEDY_A: Lesson[] = [
  {
    id: 'a2z-assign-cookies',
    gist: 'Each child has a greed factor g, and each cookie a size s; a child is happy with one cookie whose size is at least their greed. Each child gets at most one cookie. Find the most happy children. Here the program reads “n m”, then the n greed factors, then the m cookie sizes (each list up to 3·10⁴), and prints the count.',
    example: 'greed 1 2 3, cookies 1 1 → 1. greed 1 2, cookies 1 2 3 → 2.',
    intuition: 'Give small cookies to the least greedy children first. Sort both lists. Walk the cookies from small to large: if the current cookie satisfies the least greedy unfed child, feed that child; either way the cookie is used up or useless for everyone left.',
    pattern: { name: 'Sort both, match with two pointers', signals: ['Match items to people with a threshold', 'Maximise the number of matches'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'greed 1 2 3, cookies 1 1',
      steps: [
        { note: 'Cookie 1 ≥ greed 1: child 1 fed.', state: '1' },
        { note: 'Cookie 1 < greed 2: skip the cookie.', state: '1' },
        { note: 'Out of cookies.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'For each child, search the smallest fitting cookie', idea: 'Scan all unused cookies per child.', code: java`
for (int c : g) { int best = -1; for (int j = 0; j < m; j++) if (!used[j] && s[j] >= c && (best < 0 || s[j] < s[best])) best = j; if (best >= 0) { used[best] = true; cnt++; } }`, tc: 'O(n · m)', sc: 'O(m)', why: 'Quadratic, and the child order still matters.' },
      { level: 'optimal', name: 'Sort and two pointers', idea: 'Smallest cookie to the least greedy child it can satisfy.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), m = Integer.parseInt(st.nextToken());
        int[] g = new int[n], s = new int[m];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) g[i] = Integer.parseInt(st.nextToken());
        String line = br.readLine();
        st = new StringTokenizer(line == null ? "" : line);
        for (int j = 0; j < m; j++) s[j] = Integer.parseInt(st.nextToken());
        Arrays.sort(g);
        Arrays.sort(s);
        int child = 0;
        for (int j = 0; j < m && child < n; j++)
            if (s[j] >= g[child]) child++;          // this cookie feeds the least greedy child
        System.out.println(child);
    }
}`), tc: 'O(n log n + m log m)', sc: 'O(1) besides sorting', why: 'Sorting dominates; the match is linear.', gain: 'A cookie too small for the least greedy child is too small for everyone.' },
    ],
    edgeCases: ['No cookies: 0.', 'Cookies bigger than needed are fine; never save a big cookie for later.'],
    related: ['a2z-n-meetings', 'a2z-lemonade-change', '/t/greedy'],
  },
  {
    id: 'a2z-fractional-knapsack',
    gist: 'You have a bag holding total weight W and n items, each with a value and a weight. You may take any fraction of an item and get that fraction of its value. Find the most value. Here the program reads “n W” (n up to 10⁵), then n lines “value weight” (each up to 10⁵ for values and weights, W up to 10⁹), and prints the best value rounded to 6 decimals.',
    example: 'W = 50, items (60, 10), (100, 20), (120, 30) → 240.000000 (all of the first two, two thirds of the third).',
    intuition: 'Because items can be cut, the best use of each unit of capacity is the item with the highest value per weight. Sort by that ratio, take whole items while they fit, and take the needed fraction of the next one. Only that last item is cut.',
    pattern: { name: 'Greedy by ratio', signals: ['Items can be split', 'Maximise value under a capacity'] },
    viz: 'activity',
    dryRun: {
      input: 'W = 50, (60, 10), (100, 20), (120, 30)',
      steps: [
        { note: 'Ratios: 6, 5, 4. Take (60, 10): W left 40.', state: '60' },
        { note: 'Take (100, 20): W left 20.', state: '160' },
        { note: 'Take 20/30 of (120, 30): 80.', state: '240' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Pick the best ratio repeatedly', idea: 'Scan for the best remaining ratio each time.', code: java`
while (W > 0 && left > 0) { int best = argmaxRatioUnused(); /* take it whole or in part */ }`, tc: 'O(n²)', sc: 'O(n)', why: 'A scan per item.' },
      { level: 'optimal', name: 'Sort by ratio, exact fraction at the end', idea: 'Compare ratios by cross-multiplying; only the last item is fractional, so keep the answer as a whole number plus one fraction.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long W = Long.parseLong(st.nextToken());
        long[][] item = new long[n][];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            item[i] = new long[] { Long.parseLong(st.nextToken()), Long.parseLong(st.nextToken()) };
        }
        // higher value / weight first, compared without division: v1 * w2 vs v2 * w1
        Arrays.sort(item, (x, y) -> Long.compare(y[0] * x[1], x[0] * y[1]));
        long whole = 0;
        java.math.BigDecimal answer = null;
        for (long[] it : item) {
            if (it[1] <= W) { whole += it[0]; W -= it[1]; continue; }
            // take W / weight of this item: value * W / weight
            answer = java.math.BigDecimal.valueOf(whole * it[1] + it[0] * W)
                    .divide(java.math.BigDecimal.valueOf(it[1]), 6, java.math.RoundingMode.HALF_UP);
            break;
        }
        if (answer == null) answer = java.math.BigDecimal.valueOf(whole).setScale(6);
        System.out.println(answer.toPlainString());
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'One sort and one pass.', gain: 'Exact arithmetic: no rounding drift from adding many doubles.' },
    ],
    edgeCases: ['Everything fits: the sum of all values.', 'Why not 0/1 knapsack logic: with cutting allowed, the ratio greedy is provably best; without cutting it is not.', 'Cross-multiplying needs long: 10⁵ · 10⁵.'],
    related: ['a2z-n-meetings', 'a2z-knapsack-01', '/t/greedy'],
  },
  {
    id: 'a2z-min-coins-greedy',
    gist: 'Pay an amount using the fewest notes and coins from the Indian set 1, 2, 5, 10, 20, 50, 100, 200, 500 and 2000, with unlimited supply. Here the program reads the amount (up to 10⁶) and prints the count, then the notes and coins used, largest first.',
    example: '43 → 4 coins: 20 20 2 1. 1000 → 2: 500 500.',
    intuition: 'For this set of denominations, taking the largest note that still fits is always optimal: each denomination is such that no mix of smaller ones beats one larger one. So go from the largest down and take as many as fit.',
    pattern: { name: 'Largest first, for a canonical coin system', signals: ['Fewest coins', 'Denominations like real currency'] },
    dryRun: {
      input: '43',
      steps: [
        { note: '2000…50 do not fit. 20 fits twice: left 3.', state: '20 20' },
        { note: '10, 5 do not fit. 2 once: left 1.', state: '20 20 2' },
        { note: '1 once.', state: '20 20 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Coin change DP', idea: 'dp[x] = 1 + min over coins of dp[x − c]; works for any coin set.', code: java`
for (int x = 1; x <= amount; x++) for (int c : coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);`, tc: 'O(amount · 10)', sc: 'O(amount)', why: 'Correct for any system, but slow and memory hungry here.' },
      { level: 'optimal', name: 'Largest denomination first', idea: 'Divide by each note from the top down.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int amount = Integer.parseInt(br.readLine().trim());
        int[] notes = { 2000, 500, 200, 100, 50, 20, 10, 5, 2, 1 };
        StringBuilder used = new StringBuilder();
        int count = 0;
        for (int c : notes) {
            while (amount >= c) {               // take as many of this note as fit
                amount -= c;
                used.append(count++ > 0 ? " " : "").append(c);
            }
        }
        System.out.println(count);
        System.out.println(used);
    }
}`), tc: 'O(10 + number of coins)', sc: 'O(number of coins) for the output', why: 'One pass over ten denominations.', gain: 'No table at all.' },
    ],
    edgeCases: ['Greedy fails for some coin sets, like 1, 3, 4 for amount 6 (greedy 4 1 1, best 3 3). Then use the DP.', 'Amount 0 does not occur here.'],
    related: ['a2z-coin-change', 'a2z-lemonade-change', '/t/greedy'],
  },
  {
    id: 'a2z-lemonade-change',
    gist: 'Lemonade costs 5. Customers pay with 5, 10 or 20 bills, one at a time, and you start with no change. Decide whether you can give everyone correct change. Here the program reads n (up to 10⁵) and the bills, and prints YES or NO.',
    example: '5 5 5 10 20 → YES. 5 5 10 10 20 → NO.',
    intuition: 'Only count fives and tens. A 10 needs one 5 back. A 20 needs 15 back: prefer a 10 and a 5, because fives are more useful (they are the only change for a 10). Fall back to three fives.',
    pattern: { name: 'Keep the more flexible resource', signals: ['Simulate with counts', 'One choice keeps more options open'] },
    dryRun: {
      input: '5 5 10 10 20',
      steps: [
        { note: '5, 5: fives 2. 10: give 5, fives 1, tens 1.', state: '' },
        { note: '10: give 5, fives 0, tens 2.', state: '' },
        { note: '20: needs 10 + 5 or 5 + 5 + 5, no fives left.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every way to give change', idea: 'Branch on each payment choice.', code: java`
// recursion over (index, fives, tens) trying both ways for each 20`, tc: 'exponential without memo', sc: 'O(n)', why: 'Explores choices that never matter.' },
      { level: 'optimal', name: 'Counts, tens first for a 20', idea: 'Spend a 10 when you can; fives are scarcer change.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int five = 0, ten = 0;
        boolean ok = true;
        for (int bill : a) {
            if (bill == 5) five++;
            else if (bill == 10) { ten++; five--; }
            else if (ten > 0) { ten--; five--; }       // 15 as 10 + 5
            else five -= 3;                             // 15 as 5 + 5 + 5
            if (five < 0) { ok = false; break; }
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass with two counters.', gain: 'An exchange argument shows the 10-first choice is never worse.' },
    ],
    edgeCases: ['First customer with a 10 or 20: NO.', 'Twenties are never given as change, so do not count them.'],
    related: ['a2z-min-coins-greedy', 'a2z-assign-cookies', '/t/greedy'],
  },
  {
    id: 'a2z-valid-parenthesis-string',
    gist: 'A string has (, ) and *, where each * can be (, ) or nothing. Decide whether some choice makes the brackets balanced. Here the program reads the string (up to 10⁴ characters) and prints YES or NO.',
    example: '() → YES. (*) → YES. (*)) → YES. ((* → NO.',
    intuition: 'Instead of one count of open brackets, track the range of counts that are possible: lo (if every * closed or vanished) to hi (if every * opened). ( raises both, ) lowers both, * lowers lo and raises hi. If hi drops below 0, too many ) whatever you choose. Keep lo at 0 or more, since a negative count is never a valid choice. At the end, the string works if 0 is in the range, that is lo = 0.',
    pattern: { name: 'Track a range of possible states', signals: ['Wildcards with several meanings', 'A balance count'] },
    dryRun: {
      input: '(*))',
      steps: [
        { note: '(: lo 1, hi 1. *: lo 0, hi 2.', state: '[0, 2]' },
        { note: '): lo 0 (clamped), hi 1. ): lo 0, hi 0.', state: '[0, 0]' },
        { note: 'lo = 0 at the end.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all three meanings of each *', idea: 'Recurse with the open count.', code: java`
boolean ok(int i, int open) {
    if (open < 0) return false;
    if (i == n) return open == 0;
    char c = s.charAt(i);
    if (c == '(') return ok(i + 1, open + 1);
    if (c == ')') return ok(i + 1, open - 1);
    return ok(i + 1, open + 1) || ok(i + 1, open - 1) || ok(i + 1, open);
}`, tc: 'O(3ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Memoise (index, open)', idea: 'Only n · n states.', code: java`
// memo[i][open] over the same recursion`, tc: 'O(n²)', sc: 'O(n²)', why: 'Polynomial, but a big table.' },
      { level: 'optimal', name: 'Range of open counts', idea: 'lo and hi bound every reachable open count.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        int lo = 0, hi = 0;
        boolean ok = true;
        for (char c : s.toCharArray()) {
            if (c == '(') { lo++; hi++; }
            else if (c == ')') { lo--; hi--; }
            else { lo--; hi++; }                  // * can close, open or vanish
            if (hi < 0) { ok = false; break; }    // too many ) in every choice
            if (lo < 0) lo = 0;                   // negative counts are not real choices
        }
        System.out.println(ok && lo == 0 ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Every count between lo and hi is reachable, so two numbers describe all states.', gain: 'From a table of states to two integers.' },
    ],
    edgeCases: ['Only stars: YES (all vanish).', 'Clamp lo after the hi check, not before.'],
    related: ['a2z-valid-parentheses', 'a2z-generate-parentheses', '/t/greedy'],
  },
  {
    id: 'a2z-n-meetings',
    gist: 'One room, n meetings with start and end times. A meeting can only follow another if it starts strictly after the previous one ends. Find the most meetings you can hold. Here the program reads n (up to 10⁵), the start times on one line and the end times on the next, and prints the count.',
    example: 'start 1 3 0 5 8 5, end 2 4 6 7 9 9 → 4 (meetings 1, 2, 4, 5).',
    intuition: 'Always pick the meeting that ends first among those that can still start. Ending early leaves the most room for everything after. Sort by end time, then take each meeting that starts after the last chosen one ends.',
    pattern: { name: 'Activity selection: earliest end first', signals: ['Most non-overlapping intervals', 'One resource'] },
    viz: 'activity',
    dryRun: {
      input: '(1,2) (3,4) (0,6) (5,7) (8,9) (5,9)',
      steps: [
        { note: 'By end: (1,2) (3,4) (0,6) (5,7) (8,9) (5,9).', state: '' },
        { note: 'Take (1,2). (3,4): 3 > 2, take. (0,6): 0 ≤ 4, skip. (5,7): take.', state: '3' },
        { note: '(8,9): take. (5,9): skip.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all subsets', idea: 'Check every subset for overlaps.', code: java`
// 2^n subsets, each checked after sorting`, tc: 'O(2ⁿ · n log n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Sort by end, take greedily', idea: 'Keep the end of the last chosen meeting.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] m = new int[n][2];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) m[i][0] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) m[i][1] = Integer.parseInt(st.nextToken());
        Arrays.sort(m, (x, y) -> Integer.compare(x[1], y[1]));
        int count = 0;
        long lastEnd = Long.MIN_VALUE;
        for (int[] mt : m) {
            if (mt[0] > lastEnd) {          // starts strictly after the last one ends
                count++;
                lastEnd = mt[1];
            }
        }
        System.out.println(count);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sort plus a linear scan.', gain: 'An exchange argument: swapping any first choice for the earliest-ending one never hurts.' },
    ],
    edgeCases: ['Strict start > end here; some versions allow start = end, which changes the comparison to ≥.', 'Equal end times: any order works.'],
    related: ['a2z-non-overlapping-intervals', 'a2z-min-platforms', '/t/greedy'],
  },
  {
    id: 'a2z-jump-game',
    gist: 'You stand at index 0 of an array; from index i you may jump forward up to a[i] steps. Decide whether you can reach the last index. Here the program reads n (up to 10⁵) and the values (0 to 10⁵) and prints YES or NO.',
    example: '2 3 1 1 4 → YES. 3 2 1 0 4 → NO (every path lands on the 0).',
    intuition: 'Track the farthest index reachable so far. Walk left to right; if you reach an index beyond that farthest point, you are stuck. Otherwise extend the farthest point with i + a[i].',
    pattern: { name: 'Farthest reach so far', signals: ['Can you get to the end', 'Each cell gives a jump range'] },
    dryRun: {
      input: '3 2 1 0 4',
      steps: [
        { note: 'i 0: far 3. i 1: far 3. i 2: far 3. i 3: far 3.', state: 'far 3' },
        { note: 'i 4 > far 3: stuck.', state: 'NO' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every jump', idea: 'Recurse from each reachable index.', code: java`
boolean can(int i) { if (i >= n - 1) return true; for (int j = 1; j <= a[i]; j++) if (can(i + j)) return true; return false; }`, tc: 'exponential', sc: 'O(n)', why: 'Revisits the same indexes again and again.' },
      { level: 'better', name: 'DP from the back', idea: 'good[i] if some j in (i, i + a[i]] is good.', code: java`
good[n - 1] = true;
for (int i = n - 2; i >= 0; i--) for (int j = i + 1; j <= Math.min(n - 1, i + a[i]); j++) if (good[j]) { good[i] = true; break; }`, tc: 'O(n · max jump)', sc: 'O(n)', why: 'Quadratic in the worst case.' },
      { level: 'optimal', name: 'Farthest reach', idea: 'One pass, one number.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        long far = 0;
        boolean ok = true;
        for (int i = 0; i < n; i++) {
            if (i > far) { ok = false; break; }   // nothing reaches i
            far = Math.max(far, (long) i + a[i]);
        }
        System.out.println(ok ? "YES" : "NO");
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each index is seen once.', gain: 'Every index up to far is reachable, so far alone holds the state.' },
    ],
    edgeCases: ['n = 1: YES even if a[0] = 0.', 'A zero is only a problem if far cannot pass it.'],
    related: ['a2z-jump-game-ii', '/t/greedy'],
  },
  {
    id: 'a2z-jump-game-ii',
    gist: 'Same jumps as Jump Game, but the end is always reachable: find the fewest jumps from index 0 to the last index. Here the program reads n (up to 10⁵) and the values and prints the count.',
    example: '2 3 1 1 4 → 2 (0 → 1 → 4). 2 3 0 1 4 → 2.',
    intuition: 'Think in levels like BFS. Level 0 is index 0. The indexes reachable with one jump form a range, the next level another range, and so on. Scan the current range, track the farthest index any of them can reach; when you finish the range, that is one more jump and the next range ends at that farthest index.',
    pattern: { name: 'Greedy BFS by ranges', signals: ['Fewest jumps', 'Reach grows as a contiguous range'] },
    dryRun: {
      input: '2 3 1 1 4',
      steps: [
        { note: 'Range [0, 0]: farthest 2. Jump 1, next range ends at 2.', state: 'jumps 1' },
        { note: 'Range [1, 2]: farthest max(1 + 3, 2 + 1) = 4.', state: '' },
        { note: 'End 4 ≥ last index: jump 2.', state: '2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over all jumps', idea: 'min over every jump of 1 + rest.', code: java`
int f(int i) { if (i >= n - 1) return 0; int best = INF; for (int j = 1; j <= a[i]; j++) best = Math.min(best, 1 + f(i + j)); return best; }`, tc: 'exponential', sc: 'O(n)', why: 'Repeats subproblems.' },
      { level: 'better', name: 'DP', idea: 'dp[i] = fewest jumps to reach i; relax forward.', code: java`
Arrays.fill(dp, INF); dp[0] = 0;
for (int i = 0; i < n; i++) for (int j = 1; j <= a[i] && i + j < n; j++) dp[i + j] = Math.min(dp[i + j], dp[i] + 1);`, tc: 'O(n · max jump)', sc: 'O(n)', why: 'Quadratic in the worst case.' },
      { level: 'optimal', name: 'Level ranges', idea: 'When i reaches the end of the current range, take a jump.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int jumps = 0;
        long end = 0, far = 0;
        for (int i = 0; i < n - 1; i++) {
            far = Math.max(far, (long) i + a[i]);
            if (i == end) {             // finished this level
                jumps++;
                end = far;
                if (end >= n - 1) break;
            }
        }
        System.out.println(jumps);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass, two numbers.', gain: 'BFS without a queue, since each level is a contiguous range.' },
    ],
    edgeCases: ['n = 1: 0 jumps.', 'Loop to n − 2: standing on the last index needs no jump.'],
    related: ['a2z-jump-game', '/t/greedy'],
  },
];
