import { java } from '../../content/util';
import type { Lesson } from './types';
import { READ } from './a2z-graph-util';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const PRICES = 'Input: n, then n daily prices (n up to 10⁵, prices up to 10⁴).';

/** Striver A2Z, DP: wildcard, stocks, LIS printing. */
export const A2Z_DP_E: Lesson[] = [
  {
    id: 'a2z-wildcard-matching',
    gist: 'Decide whether a pattern matches a whole string, where ? matches any one letter and * matches any run of letters, including none. Input: the string on line 1 and the pattern on line 2 (up to 2000 each, either may be empty). Print true or false.',
    example: 's = "adceb", p = "*a*b" → true. s = "cb", p = "?a" → false.',
    intuition: 'Match prefixes. dp[i][j] says whether the first i pattern characters match the first j string letters. A letter or ? must match the current string letter, so look diagonally. A * has two choices: match nothing (drop the star: dp[i−1][j]) or swallow one more letter and stay on the star (dp[i][j−1]). The base row is "empty pattern matches only the empty string", and a pattern prefix of only stars matches the empty string.',
    pattern: { name: 'Two-string boolean DP', signals: ['Pattern with ? and *', 'Whole-string match'] },
    viz: 'lcs',
    dryRun: {
      input: 's = "adceb", p = "*a*b"',
      steps: [
        { note: 'The first * can swallow nothing, so "a" in the pattern meets "a" in the string.', state: '* = "", a = a' },
        { note: 'The second * swallows "dce".', state: '* = "dce"' },
        { note: 'b matches the last letter.', state: 'true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Backtracking', idea: 'At each * try every length it could swallow.', code: java`
// exponential on patterns like "*a*a*a*b"`, tc: 'Exponential', sc: 'O(n + m)', why: 'Each star branches many ways.' },
      { level: 'better', name: 'Full table', idea: 'dp[i][j] as described, filled for every prefix pair.', code: java`
// boolean[][] dp = new boolean[m + 1][n + 1]`, tc: 'O(n · m)', sc: 'O(n · m)', why: 'Each cell O(1).', gain: 'Each prefix pair is decided once.' },
      { level: 'optimal', name: 'Two rows', idea: 'Row i needs only row i − 1 and the cell to its left.', gain: 'O(n) space.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine(), p = br.readLine();
        s = s == null ? "" : s.trim();
        p = p == null ? "" : p.trim();
        int n = s.length(), m = p.length();
        boolean[] prev = new boolean[n + 1], cur = new boolean[n + 1];
        prev[0] = true;
        for (int i = 1; i <= m; i++) {
            char c = p.charAt(i - 1);
            cur[0] = c == '*' && prev[0];
            for (int j = 1; j <= n; j++) {
                if (c == '*') cur[j] = prev[j] || cur[j - 1];
                else cur[j] = prev[j - 1] && (c == '?' || c == s.charAt(j - 1));
            }
            boolean[] tmp = prev; prev = cur; cur = tmp;
        }
        System.out.println(prev[n]);
    }
}`), tc: 'O(n · m)', sc: 'O(n)', why: 'm rows of n + 1 cells, two kept.' },
    ],
    edgeCases: ['An empty pattern matches only an empty string.', 'A pattern of only stars matches anything.', 'cur[0] must be recomputed on every row: true only while the pattern so far is all stars.'],
    related: ['a2z-edit-distance', 'a2z-distinct-subsequences', 'a2z-lcs'],
  },
  {
    id: 'a2z-stock-ii',
    gist: `Prices are given day by day. Buy and sell as many times as you like, holding at most one share at a time (you may sell and buy on the same day). Find the most profit. ${PRICES}`,
    example: '7 1 5 3 6 4 → 7 (buy 1 sell 5, buy 3 sell 6).',
    intuition: 'Any trade from day a to day b earns the same as the sum of the day-to-day changes between them. So the best you can do is collect every day-to-day rise and skip every fall. The DP view says the same: track the best profit while holding and while not holding.',
    pattern: { name: 'Hold / not-hold states', signals: ['Unlimited trades', 'One share at a time'] },
    dryRun: {
      input: '7 1 5 3 6 4',
      steps: [
        { note: 'Rises: 1→5 (+4), 3→6 (+3). Falls are skipped.', state: '4 + 3' },
        { note: 'Total.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion over buy/sell choices', idea: 'At each day decide to buy, sell, or wait, depending on whether you hold.', code: java`
// 2^n paths`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Two-state DP', idea: 'hold = max(hold, free − price); free = max(free, hold + price).', code: java`
// long hold = -price[0], free = 0`, tc: 'O(n)', sc: 'O(1)', why: 'Two numbers per day.', gain: 'Linear.' },
      { level: 'optimal', name: 'Sum the rises', idea: 'Add max(0, price[i] − price[i−1]) over all days.', gain: 'Same O(n), simplest form.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long profit = 0;
        int prev = ni();
        for (int i = 1; i < n; i++) {
            int p = ni();
            if (p > prev) profit += p - prev;
            prev = p;
        }
        System.out.println(profit);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'One pass.' },
    ],
    edgeCases: ['Falling prices all along: 0.', 'One day: 0.', 'Flat days add nothing.'],
    related: ['a2z-stock-iii', 'a2z-stock-fee', 'a2z-stock-cooldown'],
  },
  {
    id: 'a2z-stock-iii',
    gist: `Same as before, but at most two complete trades (buy then sell), holding at most one share at a time. Find the most profit. ${PRICES}`,
    example: '3 3 5 0 0 3 1 4 → 6 (buy 0 sell 3, buy 1 sell 4).',
    intuition: 'Walk through the days keeping four running bests: after the first buy, after the first sell, after the second buy, after the second sell. Each one is built from the one before it, so a day’s price can update them in order. The last one is the answer.',
    pattern: { name: 'Staged states for limited trades', signals: ['At most k trades, k small', 'One share at a time'] },
    dryRun: {
      input: '3 3 5 0 0 3 1 4',
      steps: [
        { note: 'buy1 tracks the lowest price so far as a negative; sell1 the best single trade.', state: 'after day 6: buy1 = 0, sell1 = 3' },
        { note: 'buy2 = sell1 − price: at price 1 it becomes 2.', state: 'buy2 = 2' },
        { note: 'At price 4, sell2 = 2 + 4.', state: '6' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Split point', idea: 'For each day, best single trade before it plus best single trade after it.', code: java`
// O(n) per split → O(n²)`, tc: 'O(n²)', sc: 'O(1)', why: 'Recomputes both halves for every split.' },
      { level: 'better', name: 'Prefix and suffix best trades', idea: 'Precompute the best trade ending by day i and starting from day i, then combine.', code: java`
// left[i], right[i] arrays`, tc: 'O(n)', sc: 'O(n)', why: 'Two passes.', gain: 'Each half computed once.' },
      { level: 'optimal', name: 'Four running states', idea: 'buy1 = max(buy1, −p); sell1 = max(sell1, buy1 + p); buy2 = max(buy2, sell1 − p); sell2 = max(sell2, buy2 + p).', gain: 'O(1) space, one pass.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long buy1 = Long.MIN_VALUE / 4, sell1 = 0, buy2 = Long.MIN_VALUE / 4, sell2 = 0;
        for (int i = 0; i < n; i++) {
            long p = ni();
            buy1 = Math.max(buy1, -p);
            sell1 = Math.max(sell1, buy1 + p);
            buy2 = Math.max(buy2, sell1 - p);
            sell2 = Math.max(sell2, buy2 + p);
        }
        System.out.println(sell2);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Four updates per day.' },
    ],
    edgeCases: ['One trade may be best; sell2 still covers it (second trade of zero).', 'Updating in this order on the same day is safe: it just allows a buy and sell on one day, worth 0.', 'Falling prices: 0.'],
    related: ['a2z-stock-iv', 'a2z-stock-ii', 'a2z-stock-cooldown'],
  },
  {
    id: 'a2z-stock-iv',
    gist: 'At most k complete trades, one share at a time; find the most profit. Input: n and k, then n prices (n up to 1000, k up to 100, prices up to 1000).',
    example: 'k = 2, prices 3 2 6 5 0 3 → 7 (buy 2 sell 6, buy 0 sell 3).',
    intuition: 'Generalise the two-trade version: keep buy[t] and sell[t] for every t from 1 to k. Each day, buy[t] can start from sell[t−1], and sell[t] from buy[t]. If k is at least n/2, the limit never bites, so just sum the rises.',
    pattern: { name: 'Staged states for k trades', signals: ['"At most k transactions"'] },
    dryRun: {
      input: 'k = 2, 3 2 6 5 0 3',
      steps: [
        { note: 'sell[1] reaches 4 at price 6 (bought at 2).', state: 'sell[1] = 4' },
        { note: 'buy[2] = sell[1] − 0 = 4 at price 0.', state: 'buy[2] = 4' },
        { note: 'sell[2] = 4 + 3 at the last price.', state: '7' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion with a trade counter', idea: 'f(day, holding, tradesLeft) tried without memo.', code: java`
// exponential`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Repeats states.' },
      { level: 'better', name: 'Memoised states', idea: 'Cache f(day, holding, tradesLeft): n · 2 · k states.', code: java`
// long[][][] memo = new long[n][2][k + 1]`, tc: 'O(n · k)', sc: 'O(n · k)', why: 'Each state O(1).', gain: 'Polynomial.' },
      { level: 'optimal', name: 'Rolling buy[] and sell[]', idea: 'For each price, for t = 1..k: buy[t] = max(buy[t], sell[t−1] − p); sell[t] = max(sell[t], buy[t] + p).', gain: 'O(k) space.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), k = ni();
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = ni();
        if (k >= n / 2) {
            long s = 0;
            for (int i = 1; i < n; i++) s += Math.max(0, p[i] - p[i - 1]);
            System.out.println(s);
            return;
        }
        long[] buy = new long[k + 1], sell = new long[k + 1];
        Arrays.fill(buy, Long.MIN_VALUE / 4);
        for (int i = 0; i < n; i++)
            for (int t = 1; t <= k; t++) {
                buy[t] = Math.max(buy[t], sell[t - 1] - p[i]);
                sell[t] = Math.max(sell[t], buy[t] + p[i]);
            }
        System.out.println(sell[k]);
    }
}`), tc: 'O(n · k)', sc: 'O(k)', why: 'k updates per day.' },
    ],
    edgeCases: ['k = 0: profit 0.', 'k ≥ n/2: same as unlimited trades.', 'Fewer than 2 days: 0.'],
    related: ['a2z-stock-iii', 'a2z-stock-ii', 'a2z-stock-fee'],
  },
  {
    id: 'a2z-stock-cooldown',
    gist: `Unlimited trades, one share at a time, but after selling you must rest one full day before buying again. Find the most profit. ${PRICES}`,
    example: '1 2 3 0 2 → 3 (buy 1, sell 2, rest, buy 0, sell 2).',
    intuition: 'Three states per day: holding a share, just sold today (so tomorrow is a rest day), or free to buy. Holding comes from holding yesterday or buying today from the free state. Sold comes from holding yesterday plus today’s price. Free comes from free yesterday or sold yesterday.',
    pattern: { name: 'State machine DP', signals: ['A rule about what can follow a sale'] },
    dryRun: {
      input: '1 2 3 0 2',
      steps: [
        { note: 'Day 2 (price 2): sold = −1 + 2 = 1.', state: 'hold −1, sold 1, free 0' },
        { note: 'Day 4 (price 0): hold = max(−1, free 1 − 0) = 1, using day 3’s free value, which the day 2 sale reached after its rest day.', state: 'hold 1' },
        { note: 'Day 5 (price 2): sold = 1 + 2 = 3.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'At each day choose buy, sell (then skip a day), or wait.', code: java`
// exponential`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'dp arrays per day', idea: 'Arrays hold[i], sold[i], free[i] from the transitions.', code: java`
// three arrays of length n`, tc: 'O(n)', sc: 'O(n)', why: 'O(1) per day.', gain: 'Linear.' },
      { level: 'optimal', name: 'Three variables', idea: 'Same transitions, keeping only yesterday’s three values.', gain: 'O(1) space.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        long hold = Long.MIN_VALUE / 4, sold = Long.MIN_VALUE / 4, free = 0;
        for (int i = 0; i < n; i++) {
            long p = ni();
            long nh = Math.max(hold, free - p);
            long ns = hold + p;
            long nf = Math.max(free, sold);
            hold = nh; sold = ns; free = nf;
        }
        System.out.println(Math.max(0, Math.max(sold, free)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Three updates per day.' },
    ],
    edgeCases: ['Compute all three new values from yesterday’s before overwriting.', 'The answer is never "holding".', 'One day: 0.'],
    related: ['a2z-stock-ii', 'a2z-stock-fee', 'a2z-frog-jump'],
  },
  {
    id: 'a2z-stock-fee',
    gist: 'Unlimited trades, one share at a time, and each completed trade costs a fixed fee. Find the most profit. Input: n and the fee, then n prices (n up to 10⁵, prices and fee up to 5·10⁴).',
    example: 'fee 2, prices 1 3 2 8 4 9 → 8 (buy 1 sell 8, buy 4 sell 9: 7 − 2 + 5 − 2).',
    intuition: 'The rise-summing trick no longer works, because splitting one long trade into many small ones pays the fee many times. Go back to two states: holding or not. Charge the fee when selling.',
    pattern: { name: 'Hold / not-hold with a cost', signals: ['Unlimited trades with a per-trade fee'] },
    dryRun: {
      input: 'fee 2, 1 3 2 8 4 9',
      steps: [
        { note: 'hold = −1 after day 1. At 8, free = −1 + 8 − 2 = 5.', state: 'free 5' },
        { note: 'At 4, hold = max(−1, 5 − 4) = 1.', state: 'hold 1' },
        { note: 'At 9, free = 1 + 9 − 2 = 8.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Recursion', idea: 'Try buy/sell/wait each day.', code: java`
// exponential`, tc: 'O(2ⁿ)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Two variables', idea: 'hold = max(hold, free − p); free = max(free, hold + p − fee).', gain: 'Linear time, constant space.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni(), fee = ni();
        long hold = Long.MIN_VALUE / 4, free = 0;
        for (int i = 0; i < n; i++) {
            long p = ni();
            long nh = Math.max(hold, free - p);
            long nf = Math.max(free, hold + p - fee);
            hold = nh; free = nf;
        }
        System.out.println(free);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two updates per day.' },
    ],
    edgeCases: ['A fee larger than every rise: 0.', 'Fee 0: same as unlimited trades.', 'Charge the fee once per trade, not on both buy and sell.'],
    related: ['a2z-stock-ii', 'a2z-stock-cooldown', 'a2z-stock-iv'],
  },
  {
    id: 'a2z-print-lis',
    gist: 'Print one longest strictly increasing subsequence of an array. Several can exist, so this lesson fixes the rule: dp[i] is the longest run ending at i, built from the earliest j before i that gives the best length; the answer ends at the first index with the overall best length. Input: n, then n numbers (n up to 2000). Output the subsequence on one line.',
    example: '5 4 11 1 16 8 → 5 11 16.',
    intuition: 'Length alone is not enough to rebuild the sequence, so remember where each best run came from: parent[i] is the index just before i in its run. After filling dp, start at the end of the best run and follow parents back to the start, then reverse.',
    pattern: { name: 'LIS with parent links', signals: ['"Print" the subsequence', 'n small enough for O(n²)'] },
    dryRun: {
      input: '5 4 11 1 16 8',
      steps: [
        { note: 'dp: 1 1 2 1 3 2. 11 extends 5 (earliest j giving 2).', state: 'parent[2] = 0' },
        { note: '16 extends 11 (dp 3), parent 2.', state: 'parent[4] = 2' },
        { note: 'Best length 3 first at index 4: 16 → 11 → 5, reversed.', state: '5 11 16' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsequences', idea: 'Try every subset, keep the longest increasing one.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'O(n²) DP with parents', idea: 'For each i, scan j < i with a[j] < a[i] and keep the first j with the largest dp[j]. Then walk parents back from the first best end.', gain: 'Polynomial, and the parents make printing trivial.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], dp = new int[n], par = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        int end = 0;
        for (int i = 0; i < n; i++) {
            dp[i] = 1; par[i] = -1;
            for (int j = 0; j < i; j++)
                if (a[j] < a[i] && dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; par[i] = j; }
            if (dp[i] > dp[end]) end = i;
        }
        ArrayList<Integer> seq = new ArrayList<>();
        for (int i = end; i != -1; i = par[i]) seq.add(a[i]);
        Collections.reverse(seq);
        StringBuilder sb = new StringBuilder();
        for (int x : seq) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'A scan of all earlier indices per index.' },
    ],
    edgeCases: ['Strictly increasing: equal values cannot follow each other.', 'Decreasing array: any single element; this rule prints the first.', 'The O(n log n) method can also print an LIS, but may pick a different one.'],
    related: ['a2z-largest-divisible-subset', 'a2z-longest-string-chain', 'a2z-print-lcs'],
  },
  {
    id: 'a2z-largest-divisible-subset',
    gist: 'From distinct positive numbers, pick the largest set where for every pair one divides the other. Print it in increasing order. Several may exist; this lesson sorts the numbers, builds the chain like an LIS taking the earliest best predecessor, and ends at the first index with the best length. Input: n, then n numbers (n up to 1000).',
    example: '1 2 4 8 → 1 2 4 8. 1 2 3 → 1 2.',
    intuition: 'After sorting, a set where every pair divides is just a chain where each number divides the next: if a | b and b | c then a | c. So it is a longest increasing subsequence where "increasing" means "divisible by the previous", and the same parent trick prints it.',
    pattern: { name: 'Sort, then LIS with a custom rule', signals: ['Pairwise condition that is transitive', 'Pick the largest subset'] },
    dryRun: {
      input: '3 4 16 8',
      steps: [
        { note: 'Sort: 3 4 8 16.', state: 'dp 1 1 1 1' },
        { note: '8 % 4 = 0 → dp 2; 16 % 8 = 0 → dp 3.', state: 'dp 1 1 2 3' },
        { note: 'Walk back from 16.', state: '4 8 16' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All subsets', idea: 'Check every subset for the pairwise rule.', code: java`
// 2^n subsets × n² checks`, tc: 'O(2ⁿ · n²)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'optimal', name: 'Sorted LIS with parents', idea: 'dp[i] = 1 + best dp[j] over j < i with a[i] % a[j] = 0; keep the earliest such j as the parent.', gain: 'Transitivity lets one check per pair replace checking the whole set.', code: prog(HEAD, READ, java`
    public static void main(String[] args) throws IOException {
        int n = ni();
        int[] a = new int[n], dp = new int[n], par = new int[n];
        for (int i = 0; i < n; i++) a[i] = ni();
        Arrays.sort(a);
        int end = 0;
        for (int i = 0; i < n; i++) {
            dp[i] = 1; par[i] = -1;
            for (int j = 0; j < i; j++)
                if (a[i] % a[j] == 0 && dp[j] + 1 > dp[i]) { dp[i] = dp[j] + 1; par[i] = j; }
            if (dp[i] > dp[end]) end = i;
        }
        ArrayList<Integer> seq = new ArrayList<>();
        for (int i = end; i != -1; i = par[i]) seq.add(a[i]);
        Collections.reverse(seq);
        StringBuilder sb = new StringBuilder();
        for (int x : seq) sb.append(x).append(' ');
        System.out.println(sb.toString().trim());
    }
}`), tc: 'O(n²)', sc: 'O(n)', why: 'Pairs of indices.' },
    ],
    edgeCases: ['Sorting first is what makes "divides the previous" enough.', 'A single number is always a valid set.', '1 divides everything, so it joins any chain.'],
    related: ['a2z-print-lis', 'a2z-longest-string-chain', 'a2z-number-of-lis'],
  },
];
