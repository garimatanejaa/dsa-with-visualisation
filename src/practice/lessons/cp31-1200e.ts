import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_E: Lesson[] = [
  {
    id: 'cf-1671C',
    gist: 'Shop prices start at aᵢ and all rise by 1 each day. With x coins per day (unspent coins are lost), buy as many packs as possible each day. Count all packs ever bought.',
    example: 'a = 2 1 2, x = 7 → 11.',
    intuition:
      'Each day the best plan is to buy the cheapest packs, so sort the prices. Buying the k cheapest on day d costs pre[k] + k·(d − 1). That stays within x for days 1 … (x − pre[k]) / k + 1. On every one of those days at least k packs are bought, so the k-th cheapest pack is bought exactly that many times. Add that count for every k whose day-1 total fits.',
    pattern: { name: 'Sort, prefix sums, count contributions per k', signals: ['Prices rise uniformly over time', 'Greedy cheapest-first each day', 'Simulation would take up to 10⁹ days'] },
    dryRun: {
      input: 'a sorted = 1 2 2, x = 7; prefix 1, 3, 5',
      steps: [
        { note: 'k = 1: (7 − 1) / 1 + 1.', state: '7 days' },
        { note: 'k = 2: (7 − 3) / 2 + 1.', state: '3 days' },
        { note: 'k = 3: (7 − 5) / 3 + 1.', state: '1 day' },
        { note: 'Add them.', state: '11' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate day by day',
        idea: 'Each day, sort current prices and buy greedily until x runs out; stop when nothing is affordable.',
        code: java`
long total(long[] a, long x) {
    Arrays.sort(a);
    long packs = 0;
    for (long d = 0; ; d++) {
        long spent = 0, bought = 0;
        for (long v : a) if (spent + v + d <= x) { spent += v + d; bought++; } else break;
        if (bought == 0) return packs;
        packs += bought;
    }
}`,
        tc: 'O(n · x)',
        sc: 'O(1)',
        why: 'x can be 10⁹ days.',
      },
      {
        level: 'optimal',
        name: 'Days each prefix stays affordable',
        idea: 'Sort a, walk prefix sums pre[k], and add (x − pre[k]) / k + 1 while pre[k] ≤ x.',
        gain: 'Counts every day at once instead of simulating it.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            in.nextToken();
            long x = (long) in.nval;
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            Arrays.sort(a);
            long prefix = 0, total = 0;
            for (int k = 1; k <= n; k++) {
                prefix += a[k - 1];
                if (prefix > x) break;
                total += (x - prefix) / k + 1;
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'The total can reach about 2·10⁹ · ln n, so use long.',
      },
    ],
    edgeCases: ['Even the cheapest pack is over x: 0.', 'Stop once the prefix passes x; larger k only cost more.', 'One shop: x − a₁ + 1 packs.'],
    related: ['cf-1873E', '/t/sorting', '/t/greedy'],
  },
  {
    id: 'cf-1635C',
    gist: 'Set aₓ = a_y − a_z (x < y < z) at most n times to make the array non-decreasing. Print the operations or −1.',
    example: 'a = 5 −4 2 −1 2 → set the first three to −1 − 2 = −3.',
    intuition:
      'The last two elements can never change (no z after them). So if aₙ₋₁ > aₙ, it is impossible. If aₙ ≥ 0, set every earlier element to aₙ₋₁ − aₙ: that is ≤ aₙ₋₁ and the same everywhere, so the array becomes sorted in n − 2 moves. If aₙ < 0, look at the last operation in any sequence: it writes a_y − a_z into some aₓ. In the final sorted array a_z ≤ aₙ < 0, so a_y − a_z > a_y, which puts a bigger value before a_y and breaks the order. So no operation can be used, and only an already sorted array works.',
    pattern: { name: 'Untouchable suffix decides everything', signals: ['Operation writes using later elements', 'Make the array sorted', 'Any valid sequence accepted'] },
    dryRun: {
      input: 'a = 5 −4 2 −1 2',
      steps: [
        { note: 'Last two: −1 ≤ 2 and 2 ≥ 0.', state: 'possible' },
        { note: 'Value to write: −1 − 2.', state: '−3' },
        { note: 'Set positions 1, 2, 3 using (4, 5).', state: '−3 −3 −3 −1 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over operations',
        idea: 'BFS over arrays reachable by operations until one is sorted.',
        code: java`
// BFS: state = array; edges = every (x, y, z) with x < y < z
// stop at the first sorted array`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Only for arrays of length 3 or 4 with small values.',
      },
      {
        level: 'optimal',
        name: 'Copy aₙ₋₁ − aₙ into every earlier slot',
        idea: 'If already sorted, print 0. Else if aₙ₋₁ > aₙ or aₙ < 0, print −1. Else print n − 2 operations (i, n − 1, n).',
        gain: 'The suffix argument gives a fixed recipe; no search.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int t = (int) in.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            in.nextToken();
            int n = (int) in.nval;
            long[] a = new long[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
            boolean sorted = true;
            for (int i = 0; i + 1 < n; i++) if (a[i] > a[i + 1]) { sorted = false; break; }
            if (sorted) { out.append(0).append('\n'); continue; }
            if (a[n - 2] > a[n - 1] || a[n - 1] < 0) { out.append(-1).append('\n'); continue; }
            out.append(n - 2).append('\n');
            for (int i = 1; i <= n - 2; i++)
                out.append(i).append(' ').append(n - 1).append(' ').append(n).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: '|aₙ₋₁ − aₙ| ≤ 2·10⁹, far inside the 10¹⁸ limit.',
      },
    ],
    edgeCases: ['Already sorted: 0 operations, even if aₙ < 0.', 'aₙ₋₁ > aₙ: always −1.', 'Any valid answer is accepted, so this can differ from the sample.'],
    related: ['cf-1821B', '/t/greedy'],
  },
  {
    id: 'cf-1594C',
    gist: 'Choosing x turns every position not divisible by x into c. Make the whole string c with the fewest choices.',
    example: 'n = 4, c = a, s = baaa → 1 operation, x = 2.',
    intuition:
      'If the string is already all c, the answer is 0. One operation with x changes everything except multiples of x, so it works exactly when every multiple of x already holds c; try each x. If none works, two operations always do: x = n fixes every position except n, then x = n − 1 fixes n, because n is never a multiple of n − 1 when n ≥ 3.',
    pattern: { name: 'Answer is 0, 1 or 2: check the small cases', signals: ['Operations tied to multiples', 'A guaranteed fallback exists', 'Any valid sequence accepted'] },
    dryRun: {
      input: 'n = 4, c = b, s = bzyx',
      steps: [
        { note: 'x = 1: position 1 is b, but every position is a multiple.', state: 'z at 2 fails' },
        { note: 'x = 2, 3, 4: positions 2, 3, 4 are not b.', state: 'no single x' },
        { note: 'Fallback.', state: '2 operations: 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every sequence of up to two x',
        idea: 'Simulate each choice of one or two x values.',
        code: java`
// for m in 0..2: for each tuple of m values in 1..n: simulate; if all c, print`,
        tc: 'O(n³)',
        sc: 'O(n)',
        why: 'n² pairs, each simulated in O(n).',
      },
      {
        level: 'optimal',
        name: 'Check each x via its multiples',
        idea: 'For x = 1 … n, walk x, 2x, … and stop at a non-c character. The first x that passes is a 1-step answer; otherwise print n − 1 and n.',
        gain: 'Walking multiples of every x costs n log n in total.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int n = Integer.parseInt(st.nextToken());
            char c = st.nextToken().charAt(0);
            String s = br.readLine().trim();
            boolean allC = true;
            for (int i = 0; i < n; i++) if (s.charAt(i) != c) { allC = false; break; }
            if (allC) { out.append(0).append('\n'); continue; }
            int one = -1;
            for (int x = 1; x <= n && one < 0; x++) {
                boolean ok = true;
                for (int m = x; m <= n; m += x) if (s.charAt(m - 1) != c) { ok = false; break; }
                if (ok) one = x;
            }
            if (one > 0) out.append(1).append('\n').append(one).append('\n');
            else out.append(2).append('\n').append(n - 1).append(' ').append(n).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Each x stops at its first bad multiple, and there are about n / x multiples.',
      },
    ],
    edgeCases: ['Already all c: print just 0.', 'x = n works whenever the last character is c.', 'n ≥ 3 guarantees n is not a multiple of n − 1.'],
    related: ['cf-1734C', '/t/greedy'],
  },
  {
    id: 'cf-1582C',
    gist: 'Pick one letter and erase some of its copies so the string becomes a palindrome. Erase as few as possible, or print −1.',
    example: 'rprarlap → 3 (erase r three times).',
    intuition:
      'Fix a letter c and match from both ends. If the ends agree, keep both and move in. If they differ, one of them must be c, otherwise c cannot fix this pair; erase that one and count it. If both ends differ and neither is c, this letter fails. Erasing only when forced is optimal, since keeping matched pairs never hurts. Try all 26 letters and take the smallest count.',
    pattern: { name: 'Two-pointer palindrome per candidate letter', signals: ['Delete copies of one letter', 'Make a palindrome', 'Small alphabet to try'] },
    dryRun: {
      input: 'abcaacab, try c = b',
      steps: [
        { note: 'a = a: match.', state: 'move in' },
        { note: 'b vs a: erase b.', state: 'erased 1' },
        { note: 'c = c, a = a.', state: 'move in' },
        { note: 'Remaining b vs a again: erase b.', state: 'erased 2 → best 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every letter, every subset of its copies',
        idea: 'Try erasing each subset of positions of each letter and check for a palindrome.',
        code: java`
// for each letter c with positions P: for each subset of P: erase, check palindrome, keep smallest`,
        tc: 'O(26 · 2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Greedy two pointers for each letter',
        idea: 'For each letter that appears, run the matching loop and count forced erasures.',
        gain: 'Each letter costs one O(n) pass.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            char[] s = br.readLine().trim().toCharArray();
            boolean[] present = new boolean[26];
            for (char ch : s) present[ch - 'a'] = true;
            int best = -1;
            for (int c = 0; c < 26; c++) {
                if (!present[c]) continue;
                int i = 0, j = s.length - 1, erased = 0;
                boolean ok = true;
                while (i < j) {
                    if (s[i] == s[j]) { i++; j--; }
                    else if (s[i] - 'a' == c) { i++; erased++; }
                    else if (s[j] - 'a' == c) { j--; erased++; }
                    else { ok = false; break; }
                }
                if (ok && (best < 0 || erased < best)) best = erased;
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(26 · n)',
        sc: 'O(n)',
        why: 'Only letters that appear are tried; the others would erase nothing and behave like no letter at all.',
      },
    ],
    edgeCases: ['Already a palindrome: 0.', 'No letter works: −1.', 'Compare with cf-1610B, which is the same idea on numbers.'],
    related: ['cf-1610B', '/t/two-pointers'],
  },
];
