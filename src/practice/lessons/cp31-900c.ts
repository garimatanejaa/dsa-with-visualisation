import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 900, third batch. Statements read on Codeforces; all text is our own. */
export const CP31_900_C: Lesson[] = [
  {
    id: 'cf-1726A',
    gist: 'Do exactly one operation: pick a block and rotate it cyclically some number of times. Make (last element − first element) as large as possible.',
    example: '2 1 5 → 4 (rotate the first two to get 1 2 5).',
    intuition:
      'One rotation can only do one of three useful things. Keep the first element and pull any later element to the end (rotate a suffix): gives max(a₂..aₙ) − a₁. Keep the last element and pull any earlier element to the front (rotate a prefix): gives aₙ − min(a₁..aₙ₋₁). Or rotate the whole array, which puts some aᵢ first and its left neighbour aᵢ₋₁ last: gives max over i of aᵢ₋₁ − aᵢ (cyclically). Take the best of the three.',
    pattern: { name: 'List what one move can reach', signals: ['Exactly one operation', 'Objective uses only the two ends', 'Small n, so a brute force can check the idea'] },
    dryRun: {
      input: '2 1 8 1',
      steps: [
        { note: 'Rotate a suffix: best later element minus 2.', state: '8 − 2 = 6' },
        { note: 'Rotate a prefix: 1 minus smallest earlier element.', state: '1 − 1 = 0' },
        { note: 'Rotate everything: neighbour pairs aᵢ₋₁ − aᵢ.', state: '8 − 1 = 7 is the best' },
        { note: 'Answer.', state: '7' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every block and every rotation',
        idea: 'For each block [l, r] and each shift, build the array and measure last − first.',
        code: java`
int best(int[] a) {
    int n = a.length, best = Integer.MIN_VALUE;
    for (int l = 0; l < n; l++)
        for (int r = l; r < n; r++)
            for (int k = 1; k <= r - l + 1; k++) {
                int len = r - l + 1;
                int first = l == 0 ? a[l + k % len] : a[0];
                int last = r == n - 1 ? a[l + (len - 1 + k) % len] : a[n - 1];
                best = Math.max(best, last - first);
            }
    return best;
}`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'About 10⁹ steps at n = 2000, and it hides the three cases.',
      },
      {
        level: 'optimal',
        name: 'Best of three cases',
        idea: 'max( max(a₂..aₙ) − a₁, aₙ − min(a₁..aₙ₋₁), max over i of aᵢ₋₁ − aᵢ cyclic ). For n = 1 the answer is 0.',
        gain: 'Three linear scans replace the search over blocks and shifts.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
            if (n == 1) { out.append(0).append('\n'); continue; }
            int best = Integer.MIN_VALUE;
            for (int i = 1; i < n; i++) best = Math.max(best, a[i] - a[0]);
            for (int i = 0; i < n - 1; i++) best = Math.max(best, a[n - 1] - a[i]);
            for (int i = 0; i < n; i++) best = Math.max(best, a[(i - 1 + n) % n] - a[i]);
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(n)',
        why: 'Three passes.',
      },
    ],
    edgeCases: ['n = 1: rotating does nothing, answer 0.', 'Sorted increasing: max − a₁ = aₙ − a₁.', 'The cyclic case catches arrays like 2 1 8 1 where both ends must change.'],
    related: ['cf-1903A', 'cf-1853A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1696B',
    gist: 'One operation picks a block and sets every element in it to the block\'s mex (smallest non-negative number missing from it). What is the fewest operations to make the whole array zero?',
    example: '0 2 3 0 1 2 0 → 2.',
    intuition:
      'If everything is already 0, the answer is 0. A block with no zeros has mex 0, so one operation clears a block of non-zeros. If all non-zeros sit in one unbroken stretch, 1 operation is enough. Otherwise use 2: first apply it to the whole array (the mex is some positive value, so every element becomes that same non-zero value), then apply it again (mex of a block with no 0 is 0).',
    pattern: { name: 'Answer is 0, 1 or 2', signals: ['An operation that can clear any block of a certain kind', 'A two-step trick works for every input', 'Count blocks to decide between the small answers'] },
    dryRun: {
      input: '0 2 3 0 1 2 0',
      steps: [
        { note: 'Non-zero stretches.', state: '[2 3] and [1 2] → 2 stretches' },
        { note: 'More than one stretch.', state: 'answer 2' },
        { note: 'Check: whole array mex is 4, then mex of all 4s is 0.', state: '0 0 0 0 0 0 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Clear each stretch separately',
        idea: 'Apply the operation to every maximal block of non-zeros.',
        code: java`
int ops(long[] a) {
    int blocks = 0;
    for (int i = 0; i < a.length; i++)
        if (a[i] != 0 && (i == 0 || a[i - 1] == 0)) blocks++;
    return blocks;
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Correct as a plan, but not minimal: 3 stretches take 3, while the whole-array trick always needs only 2.',
      },
      {
        level: 'optimal',
        name: 'Cap the count at 2',
        idea: 'blocks = number of non-zero stretches. Answer = min(blocks, 2).',
        gain: 'Uses the two-step whole-array trick for any number of stretches above 1.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int blocks = 0;
            boolean prevNonZero = false;
            for (int i = 0; i < n; i++) {
                st.nextToken();
                boolean nz = st.nval != 0;
                if (nz && !prevNonZero) blocks++;
                prevNonZero = nz;
            }
            out.append(Math.min(blocks, 2)).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n) per test',
        sc: 'O(1)',
        why: 'One scan.',
      },
    ],
    edgeCases: ['All zero: 0.', 'One huge value like 10⁹: one block, 1.', 'Zeros only at the ends: still one block.'],
    related: ['cf-1829B', 'cf-1869A', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1679A',
    gist: 'Buses have 4 or 6 wheels. Given the total number of wheels n (up to 10¹⁸), print the fewest and the most buses possible, or −1.',
    example: 'n = 24 → 4 6 (four 6-wheel buses, or six 4-wheel buses).',
    intuition:
      'Every bus has an even number of wheels, and the smallest total is 4, so odd n or n < 4 is impossible. Any even n ≥ 4 works. For the most buses, use as many 4s as possible: n / 4 (one 6 fixes a remainder of 2). For the fewest, use as many 6s as possible: ⌈n / 6⌉ (a remainder of 2 or 4 is fixed by trading in 4s).',
    pattern: { name: 'Greedy with small coin sets', signals: ['Two item sizes', 'Min and max count', 'Values too big for DP'] },
    dryRun: {
      input: 'n = 14',
      steps: [
        { note: 'Even and at least 4.', state: 'possible' },
        { note: 'Most buses: 14 / 4.', state: '3 (4 + 4 + 6)' },
        { note: 'Fewest buses: ⌈14 / 6⌉.', state: '3 (6 + 4 + 4)' },
        { note: 'Answer.', state: '3 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every count of 6-wheel buses',
        idea: 'For each count of 6s, check whether the rest splits into 4s.',
        code: java`
long[] range(long n) {
    long lo = Long.MAX_VALUE, hi = -1;
    for (long six = 0; six * 6 <= n; six++) {
        long rest = n - six * 6;
        if (rest % 4 == 0) { long buses = six + rest / 4; lo = Math.min(lo, buses); hi = Math.max(hi, buses); }
    }
    return hi < 0 ? null : new long[]{lo, hi};
}`,
        tc: 'O(n / 6)',
        sc: 'O(1)',
        why: 'n can be 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Two formulas',
        idea: 'Odd n or n < 4: −1. Otherwise print (n + 5) / 6 and n / 4.',
        gain: 'Greedy on the bigger and the smaller bus gives the two answers directly.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            if (n % 2 == 1 || n < 4) out.append(-1).append('\n');
            else out.append((n + 5) / 6).append(' ').append(n / 4).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(1) per test',
        sc: 'O(1)',
        why: 'Two divisions.',
      },
    ],
    edgeCases: ['n = 2: −1 (too small).', 'n = 4 and n = 6: 1 1.', 'n up to 10¹⁸: read with Long.parseLong.'],
    related: ['cf-1814A', 'cf-1845A', '/t/greedy'],
  },
  {
    id: 'cf-1666D',
    gist: 'Each turn, someone names a letter and the first copy of that letter is deleted from the word s. Can you end with exactly the word t?',
    example: 'DETERMINED → TRME is possible. DETERMINED → TERM is not.',
    intuition:
      'Deleting always removes the first copy, so for each letter the copies that survive are the last ones. If t needs k copies of a letter, the survivors are exactly the last k copies of that letter in s. Mark those, read the marked letters in order, and compare with t.',
    pattern: { name: 'Greedy from the right', signals: ['"First occurrence" deletions', 'Order of survivors matters', 'Check if a target is reachable'] },
    dryRun: {
      input: 's = DETERMINED, t = TERM',
      steps: [
        { note: 't needs T, E, R, M once each.', state: 'keep the last T, E, R, M of s' },
        { note: 'Last copies in s: T(3) R(5) M(6) E(9).', state: 'kept order: T R M E' },
        { note: 'TRME ≠ TERM.', state: 'NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Search over sequences of called letters',
        idea: 'BFS over words: from each word, try deleting the first copy of every letter.',
        code: java`
boolean reach(String s, String t) {
    java.util.Set<String> seen = new java.util.HashSet<>();
    java.util.ArrayDeque<String> q = new java.util.ArrayDeque<>(java.util.List.of(s));
    while (!q.isEmpty()) {
        String w = q.poll();
        if (w.equals(t)) return true;
        if (w.length() <= t.length()) continue;
        for (char c = 'A'; c <= 'Z'; c++) {
            int i = w.indexOf(c);
            if (i >= 0) { String nw = w.substring(0, i) + w.substring(i + 1); if (seen.add(nw)) q.add(nw); }
        }
    }
    return false;
}`,
        tc: 'Exponential in the number of deletions',
        sc: 'Exponential',
        why: 'Fine for tiny words, too slow for 10,000 tests of length 30.',
      },
      {
        level: 'optimal',
        name: 'Keep the last copies',
        idea: 'Count letters in t. Scan s from the right, keeping a letter while its needed count is positive. Reverse the kept letters and compare with t.',
        gain: 'One pass decides it, because the survivors of each letter are forced.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (n-- > 0) {
            StringTokenizer tk = new StringTokenizer(br.readLine());
            String s = tk.nextToken(), t = tk.nextToken();
            int[] need = new int[26];
            for (char c : t.toCharArray()) need[c - 'A']++;
            StringBuilder kept = new StringBuilder();
            for (int i = s.length() - 1; i >= 0; i--) {
                int c = s.charAt(i) - 'A';
                if (need[c] > 0) { need[c]--; kept.append(s.charAt(i)); }
            }
            out.append(kept.reverse().toString().equals(t) ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(|s| + |t|) per test',
        sc: 'O(|s|)',
        why: 'One right-to-left scan.',
      },
    ],
    edgeCases: ['s = t: YES with zero turns.', 's lacks a letter of t: the kept string is shorter, so NO.', 'Repeated letters: only the last k copies can stay.'],
    related: ['cf-1791C', 'cf-1883B', '/t/two-pointers'],
  },
];
