import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, fifth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_E: Lesson[] = [
  {
    id: 'cf-1708B',
    gist: 'Build a₁ … aₙ inside [l, r] so that all values gcd(i, aᵢ) are different, or say it is impossible.',
    example: 'n = 10, l = 30, r = 35 → NO.',
    intuition:
      'gcd(i, aᵢ) divides i, so it is at most i. Position 1 must give 1, then position 2 has only 1 or 2 left and 1 is taken, so it must give 2, and so on: every position is forced to have gcd(i, aᵢ) = i, which means i must divide aᵢ. So the question is simply whether each i has a multiple in [l, r]. Take the smallest multiple of i that is at least l; if it passes r, the answer is NO.',
    pattern: { name: 'Induction forces the answer, then construct greedily', signals: ['All values must be distinct', 'Each value is bounded by its index', 'Any valid array accepted'] },
    dryRun: {
      input: 'n = 5, l = 1, r = 5',
      steps: [
        { note: 'i = 1: smallest multiple ≥ 1.', state: '1' },
        { note: 'i = 2: smallest multiple ≥ 1.', state: '2' },
        { note: 'i = 3, 4, 5 likewise.', state: '3 4 5' },
        { note: 'All ≤ 5.', state: 'YES, 1 2 3 4 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every array',
        idea: 'Search all arrays with values in [l, r] for one with distinct gcds.',
        code: java`
boolean search(int i, int n, int l, int r, int[] a, Set<Integer> used) {
    if (i > n) return true;
    for (int v = l; v <= r; v++) {
        int g = gcd(i, v);
        if (used.add(g)) {
            a[i - 1] = v;
            if (search(i + 1, n, l, r, a, used)) return true;
            used.remove(g);
        }
    }
    return false;
}`,
        tc: 'O((r − l + 1)ⁿ)',
        sc: 'O(n)',
        why: 'Hopeless once the range or n grows.',
      },
      {
        level: 'optimal',
        name: 'Smallest multiple of i in range',
        idea: 'aᵢ = ⌈l / i⌉ · i. If any aᵢ > r, print NO; otherwise print YES and the array.',
        gain: 'The forcing argument leaves one check per index.',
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
            long l = Long.parseLong(st.nextToken()), r = Long.parseLong(st.nextToken());
            long[] a = new long[n];
            boolean ok = true;
            for (int i = 1; i <= n && ok; i++) {
                a[i - 1] = (l + i - 1) / i * i;
                if (a[i - 1] > r) ok = false;
            }
            if (!ok) { out.append("NO\n"); continue; }
            out.append("YES\n");
            for (int i = 0; i < n; i++) out.append(a[i]).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Ceiling division without floating point: (l + i − 1) / i.',
      },
    ],
    edgeCases: ['n = 1: any value in [l, r] works.', 'If r − l + 1 < n, some i ≤ n with no multiple in range usually exists; the check catches it.', 'Use long: (l + i − 1) can pass int near 10⁹.'],
    related: ['cf-1742D', '/t/greedy'],
  },
  {
    id: 'cf-1682B',
    gist: 'You may swap pᵢ and pⱼ only when pᵢ AND pⱼ = X. Find the largest X that still lets you sort the permutation of 0 … n − 1.',
    example: 'p = 0 1 3 2 → 2.',
    intuition:
      'Every value that is out of place has to move at least once, so every swap involving it must have AND exactly X, which means X keeps only bits that all misplaced values share. So X is at most the AND of the misplaced values. That AND is also enough: call it X. The value X itself is in the permutation (X ≤ n − 1), and X AND v = X for every misplaced v, so the value X can act as a helper that swaps with any misplaced value. Like sorting with a spare slot, three swaps through the helper exchange any two misplaced values. So the answer is the AND of all pᵢ with pᵢ ≠ i.',
    pattern: { name: 'Bitwise AND bound, then show the bound is reachable', signals: ['Swap allowed when an AND equals X', 'Maximise X', 'Permutation of 0 … n − 1'] },
    dryRun: {
      input: 'p = 0 3 2 1 4',
      steps: [
        { note: 'Misplaced values: 3 (at 1) and 1 (at 3).', state: '3, 1' },
        { note: 'AND them.', state: '3 & 1 = 1' },
        { note: 'Swap 3 and 1 (3 AND 1 = 1).', state: 'sorted, answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every X with a search',
        idea: 'For each X, explore all permutations reachable by allowed swaps and see if the sorted one appears.',
        code: java`
// for X from n - 1 down to 0:
//   BFS over permutations, swapping (i, j) only when p[i] & p[j] == X
//   if the sorted permutation is reached, return X`,
        tc: 'O(n · n! · n²)',
        sc: 'O(n!)',
        why: 'Only for tiny n; we used it to check the formula.',
      },
      {
        level: 'optimal',
        name: 'AND of misplaced values',
        idea: 'Start with all bits set and AND every pᵢ that is not at index i.',
        gain: 'The argument shows the upper bound is always reachable, so no search is needed.',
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
            int x = -1;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int v = (int) in.nval;
                if (v != i) x &= v;
            }
            out.append(x).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: '−1 has every bit set, so it is the neutral start for AND.',
      },
    ],
    edgeCases: ['Values already in place can be ignored entirely.', 'Two values swapped: answer is their AND, possibly 0.', 'The permutation is never already sorted, so at least two values are misplaced.'],
    related: ['cf-1842B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1673B',
    gist: 'A string is balanced if, in every substring, any two letters of the string appear counts that differ by at most 1. Check a string.',
    example: 'abc → YES, abb → NO (the substring bb has two b and zero a).',
    intuition:
      'Let k be the number of distinct letters. Any window of k letters must contain each letter exactly once, otherwise some letter appears twice with another missing. If every k-window is a full set, then sᵢ = sᵢ₋ₖ for all i, so the string is its first k letters repeated, and any substring is whole copies plus a part with no repeats, which is balanced. So: check that sᵢ = sᵢ₋ₖ for every i ≥ k. The first k letters are automatically distinct then, because all k letters must appear somewhere.',
    pattern: { name: 'Turn "all substrings" into a periodicity check', signals: ['A condition over every substring', 'Counts differ by at most 1', 'Answer YES or NO'] },
    dryRun: {
      input: 'bcba (k = 3)',
      steps: [
        { note: 'i = 3: s[3] = a vs s[0] = b.', state: 'different → NO' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every substring',
        idea: 'For each substring, count every letter of s and compare max and min.',
        code: java`
boolean balanced(String s) {
    boolean[] present = new boolean[26];
    for (char c : s.toCharArray()) present[c - 'a'] = true;
    for (int i = 0; i < s.length(); i++) {
        int[] cnt = new int[26];
        for (int j = i; j < s.length(); j++) {
            cnt[s.charAt(j) - 'a']++;
            int lo = Integer.MAX_VALUE, hi = 0;
            for (int c = 0; c < 26; c++) if (present[c]) { lo = Math.min(lo, cnt[c]); hi = Math.max(hi, cnt[c]); }
            if (hi - lo > 1) return false;
        }
    }
    return true;
}`,
        tc: 'O(26 · n²)',
        sc: 'O(1)',
        why: 'n = 2·10⁵ makes the square too slow.',
      },
      {
        level: 'optimal',
        name: 'Period equals the number of distinct letters',
        idea: 'Count distinct letters k, then confirm s[i] = s[i − k] for i from k to n − 1.',
        gain: 'One pass, from the fact that every window of k letters must be a full set.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            boolean[] present = new boolean[26];
            int k = 0;
            for (int i = 0; i < s.length(); i++)
                if (!present[s.charAt(i) - 'a']) { present[s.charAt(i) - 'a'] = true; k++; }
            boolean ok = true;
            for (int i = k; i < s.length() && ok; i++) ok = s.charAt(i) == s.charAt(i - k);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Each character is compared once.',
      },
    ],
    edgeCases: ['One distinct letter: always YES.', 'All letters distinct: YES (no i ≥ k).', 'A repeated letter inside the first k breaks the period check later.'],
    related: ['cf-1917B', '/t/sliding-window'],
  },
  {
    id: 'cf-1656B',
    gist: 'Repeatedly remove an element x and subtract x from everything left. Can the final remaining element be exactly k?',
    example: 'a = 4 2 2 7, k = 5 → YES.',
    intuition:
      'Track what the subtractions do. After removing several elements, each subtraction was by the removed value as it stood then, and these telescope: everything left has been reduced by exactly the original value of the last removed element. So the final element is aⱼ − aᵢ, where aᵢ is removed last and aⱼ survives. Any pair can be arranged that way, so the question is whether two elements differ by exactly k.',
    pattern: { name: 'Telescoping operations, then a pair-difference lookup', signals: ['Operation subtracts from all remaining elements', 'Only the final value matters', 'Ask if two values differ by k'] },
    dryRun: {
      input: 'a = 4 2 2 7, k = 5',
      steps: [
        { note: 'Put the values in a set.', state: '{2, 4, 7}' },
        { note: 'For 2: is 2 + 5 = 7 present?', state: 'yes → YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate every order',
        idea: 'Recursively remove each element in turn and check the survivor.',
        code: java`
boolean can(List<Long> a, long k) {
    if (a.size() == 1) return a.get(0) == k;
    for (int i = 0; i < a.size(); i++) {
        long x = a.get(i);
        List<Long> rest = new ArrayList<>();
        for (int j = 0; j < a.size(); j++) if (j != i) rest.add(a.get(j) - x);
        if (can(rest, k)) return true;
    }
    return false;
}`,
        tc: 'O(n!)',
        sc: 'O(n²)',
        why: 'Factorial; useful only to check the idea on tiny input.',
      },
      {
        level: 'better',
        name: 'Check every pair',
        idea: 'Answer YES if some aⱼ − aᵢ = k.',
        gain: 'The telescoping argument removes the order completely.',
        code: java`
// for i, for j: if (a[j] - a[i] == k) return true;`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Still 4·10¹⁰ pairs at the limit.',
      },
      {
        level: 'optimal',
        name: 'Sort and two pointers',
        idea: 'Sort the values. For each i, move j forward until a[j] − a[i] ≥ k, and check for equality. (A hash set of values works too.)',
        gain: 'Both pointers only move forward, so the pair check is linear after sorting.',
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
            long k = Long.parseLong(st.nextToken());
            long[] a = new long[n];
            st = new StringTokenizer(br.readLine());
            for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
            Arrays.sort(a);
            boolean ok = false;
            for (int i = 0, j = 0; i < n && !ok; i++) {
                while (j < n && a[j] - a[i] < k) j++;
                if (j < n && a[j] - a[i] == k) ok = true;
            }
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting avoids slow hash tables on tests built to cause collisions.',
      },
    ],
    edgeCases: ['k > 0, so an element cannot pair with itself.', 'Duplicates are fine: two equal values differ by 0, never by k.', 'Values can be negative; differences reach 2·10⁹, so use long.'],
    related: ['cses-1640', '/t/two-pointers', '/t/arrays-hashing'],
  },
];
