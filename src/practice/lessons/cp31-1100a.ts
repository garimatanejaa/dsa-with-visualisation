import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, first batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_A: Lesson[] = [
  {
    id: 'cf-1917B',
    gist: 'You may repeatedly delete the first or the second character. How many different non-empty strings can you end up with?',
    example: 'ababa → 9.',
    intuition:
      'Look at what a result looks like: one character picked from somewhere in the first i + 1 letters, followed by the untouched tail s[i + 1 …]. (Deleting the second letter lets you keep any earlier letter in front while removing others.) For a fixed tail start, the results differ only by that first letter, so there are as many as the distinct letters in s[0 … i]. Different tail lengths give different lengths, so nothing is counted twice. Add up the distinct-letter counts of every prefix.',
    pattern: { name: 'Describe every result by a simple shape, then count shapes', signals: ['Count distinct strings reachable by deletions', 'Operations only near the front', 'n up to 10⁵'] },
    dryRun: {
      input: 'ababa',
      steps: [
        { note: 'Distinct letters in each prefix.', state: '1, 2, 2, 2, 2' },
        { note: 'Add them.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS over strings',
        idea: 'Start from s, apply both deletions, and collect every string you can reach.',
        code: java`
int count(String s) {
    Set<String> seen = new HashSet<>();
    ArrayDeque<String> q = new ArrayDeque<>();
    seen.add(s); q.add(s);
    while (!q.isEmpty()) {
        String x = q.poll();
        if (x.length() < 2) continue;
        for (String y : new String[]{x.substring(1), x.charAt(0) + x.substring(2)})
            if (seen.add(y)) q.add(y);
    }
    return seen.size();
}`,
        tc: 'O(n³) strings and copies',
        sc: 'O(n²) strings',
        why: 'There can be about n²/2 results, each up to n long.',
      },
      {
        level: 'optimal',
        name: 'Sum of distinct letters over prefixes',
        idea: 'Walk the string with a seen set of letters; add the current set size at every step.',
        gain: 'One pass with a 26-slot array.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            br.readLine();
            String s = br.readLine().trim();
            boolean[] seen = new boolean[26];
            long distinct = 0, total = 0;
            for (int i = 0; i < s.length(); i++) {
                if (!seen[s.charAt(i) - 'a']) { seen[s.charAt(i) - 'a'] = true; distinct++; }
                total += distinct;
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'The answer can reach 26 · 10⁵, so long is safe.',
      },
    ],
    edgeCases: ['One letter: 1.', 'All letters equal: n (one string of each length).'],
    related: ['cf-1791D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1914C',
    gist: 'Quests unlock in order. The first completion of quest i gives aᵢ, repeats give bᵢ. With at most k completions, maximise experience.',
    example: 'k = 7, a = 4 3 1 2, b = 1 1 1 1 → 13.',
    intuition:
      'Decide how far you unlock: quests 1 … i, once each. That uses i completions and gives a₁ + … + aᵢ. Spend the remaining k − i completions repeating the best b among quests 1 … i. Try every i up to min(n, k), keeping a running prefix sum of a and a running max of b.',
    pattern: { name: 'Fix the prefix, use the best repeat', signals: ['Items unlock in order', 'First use and repeat use pay differently', 'A budget of k actions'] },
    dryRun: {
      input: 'k = 2, a = 1 2 5, b = 3 1 8',
      steps: [
        { note: 'i = 1: 1 + 3 · 1.', state: '4' },
        { note: 'i = 2: 1 + 2 + 0 repeats.', state: '3' },
        { note: 'Best.', state: '4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Recompute for each prefix',
        idea: 'For each i, sum a₁ … aᵢ and scan b₁ … bᵢ for its max from scratch.',
        code: java`
long best(int[] a, int[] b, int k) {
    long best = 0;
    for (int i = 1; i <= Math.min(a.length, k); i++) {
        long s = 0; int mb = 0;
        for (int j = 0; j < i; j++) { s += a[j]; mb = Math.max(mb, b[j]); }
        best = Math.max(best, s + (long) mb * (k - i));
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Running sum and running max',
        idea: 'Keep sum of a and max of b as i grows; best = max(sum + maxB · (k − i)).',
        gain: 'Each prefix in O(1).',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); long k = (long) st.nval;
            int[] a = new int[n], b = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (int) st.nval; }
            for (int i = 0; i < n; i++) { st.nextToken(); b[i] = (int) st.nval; }
            long sum = 0, maxB = 0, best = 0;
            for (int i = 0; i < n && i < k; i++) {
                sum += a[i];
                maxB = Math.max(maxB, b[i]);
                best = Math.max(best, sum + maxB * (k - i - 1));
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'All of a must be read before b, so both are stored.',
      },
    ],
    edgeCases: ['k < n: you cannot unlock past quest k.', 'Total up to 2 · 10⁸, but long avoids any doubt.'],
    related: ['cf-1859B', '/t/greedy', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1904B',
    gist: 'Start with score aᵢ. You can remove any element not larger than your score and add it to your score. For each i, how many other elements can you remove?',
    example: '20 5 1 4 2 → 4 3 0 3 1.',
    intuition:
      'Always eat the smallest remaining element: that is never worse. So sort the array. Starting from sorted position j, your score after eating everything up to j is the prefix sum P[j]. You can move on to j + 1 exactly when P[j] ≥ b[j + 1], and once you pass a point, everything you could reach from there is shared. So compute from the right: reach[j] = reach[j + 1] if P[j] ≥ b[j + 1], else j. The answer for that element is reach[j] (the count of others below or at that sorted index).',
    pattern: { name: 'Sort, prefix sums, and reach computed from the right', signals: ['Absorb smaller items to grow', 'Answer needed for every start', 'Sorted greedy is optimal'] },
    dryRun: {
      input: 'sorted 1 2 4 5 20, prefix 1 3 7 12 32',
      steps: [
        { note: 'j = 3 (5): 12 < 20.', state: 'reach 3' },
        { note: 'j = 2 (4): 7 ≥ 5.', state: 'reach 3' },
        { note: 'j = 1 (2): 3 < 4.', state: 'reach 1' },
        { note: 'j = 0 (1): 1 < 2.', state: 'reach 0' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate from every start',
        idea: 'For each i, sort the others and eat them in order while possible.',
        code: java`
int[] solve(long[] a) {
    int n = a.length; int[] ans = new int[n];
    long[] s = a.clone(); Arrays.sort(s);
    for (int i = 0; i < n; i++) {
        long score = a[i]; int count = 0; boolean skipped = false;
        for (long v : s) {
            if (!skipped && v == a[i]) { skipped = true; continue; }
            if (score >= v) { score += v; count++; } else break;
        }
        ans[i] = count;
    }
    return ans;
}`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'n reaches 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Reach array from the right',
        idea: 'Sort with indices, prefix sums, then reach[j] from n − 1 down to 0. Answer for original index = reach of its sorted position.',
        gain: 'Shares work between starts.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long[] a = new long[n];
            Integer[] idx = new Integer[n];
            for (int i = 0; i < n; i++) { st.nextToken(); a[i] = (long) st.nval; idx[i] = i; }
            Arrays.sort(idx, (x, y) -> Long.compare(a[x], a[y]));
            long[] pre = new long[n];
            for (int j = 0; j < n; j++) pre[j] = (j > 0 ? pre[j - 1] : 0) + a[idx[j]];
            int[] reach = new int[n];
            reach[n - 1] = n - 1;
            for (int j = n - 2; j >= 0; j--) reach[j] = pre[j] >= a[idx[j + 1]] ? reach[j + 1] : j;
            int[] ans = new int[n];
            for (int j = 0; j < n; j++) ans[idx[j]] = reach[j];
            for (int i = 0; i < n; i++) out.append(ans[i]).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n)',
        sc: 'O(n)',
        why: 'Sorting dominates.',
      },
    ],
    edgeCases: ['Equal values: they all get the same reach, which the right-to-left pass handles.', 'Prefix sums reach 10¹⁴: use long.'],
    related: ['cf-1876A', '/t/sorting', '/t/greedy'],
  },
  {
    id: 'cf-1899C',
    gist: 'Largest sum of a subarray where neighbouring elements always have different parity.',
    example: '−1 4 −1 0 5 −4 → 8 (4 −1 0 5).',
    intuition:
      'This is Kadane\'s algorithm with one extra rule. Normally you extend the current run if its sum is positive, or restart. Here you also must restart when two neighbours have the same parity, because that pair can never be in the same subarray.',
    pattern: { name: 'Kadane with a forced reset', signals: ['Maximum subarray sum', 'A condition between neighbours', 'Negative numbers allowed'] },
    dryRun: {
      input: '9 9 8 8',
      steps: [
        { note: '9.', state: 'cur 9' },
        { note: '9 after 9: same parity, restart.', state: 'cur 9' },
        { note: '8 after 9: extend.', state: 'cur 17' },
        { note: '8 after 8: restart.', state: 'best 17' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every subarray',
        idea: 'For each start, extend while the parity alternates, tracking the best sum.',
        code: java`
long best(int[] a) {
    long best = Long.MIN_VALUE;
    for (int l = 0; l < a.length; l++) {
        long s = 0;
        for (int r = l; r < a.length; r++) {
            if (r > l && (a[r] + a[r - 1]) % 2 == 0) break;
            s += a[r];
            best = Math.max(best, s);
        }
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Kadane with a parity check',
        idea: 'cur = (parity alternates ? max(cur, 0) : 0) + aᵢ; best = max(best, cur).',
        gain: 'One pass.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            st.nextToken(); int prev = (int) st.nval;
            long cur = prev, best = prev;
            for (int i = 1; i < n; i++) {
                st.nextToken(); int v = (int) st.nval;
                boolean alternates = (v + prev) % 2 != 0;
                cur = (alternates ? Math.max(cur, 0) : 0) + v;
                best = Math.max(best, cur);
                prev = v;
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'Using (v + prev) % 2 != 0 works for negative numbers too, where % can be −1.',
      },
    ],
    edgeCases: ['All negative: the answer is the largest single element.', 'Do not test parity with x % 2 == 1 on negatives.'],
    related: ['/t/dynamic-programming', '/t/arrays-hashing'],
    viz: 'kadane',
  },
  {
    id: 'cf-1899B',
    gist: 'Split n boxes into equal consecutive groups of k (k must divide n). For the best k, maximise the difference between the heaviest and lightest group.',
    example: '10 2 3 6 1 3 → 9 (k = 1: 10 − 1).',
    intuition:
      'Only divisors of n are allowed, and n has at most about 100 of them. For each divisor k, the group sums come straight from prefix sums. Checking a divisor costs n / k, and the sum of n / k over all divisors is small, so just try them all.',
    pattern: { name: 'Try every divisor with prefix sums', signals: ['Equal-size consecutive groups', 'k must divide n', 'Sums of blocks'] },
    dryRun: {
      input: '10 2 3 6 1 3',
      steps: [
        { note: 'k = 1: max 10, min 1.', state: '9' },
        { note: 'k = 2: 12, 9, 4.', state: '8' },
        { note: 'k = 3: 15, 10.', state: '5' },
        { note: 'Best.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every k, add up groups directly',
        idea: 'For k = 1 … n that divide n, add each group element by element.',
        code: java`
long best(long[] a) {
    int n = a.length; long best = 0;
    for (int k = 1; k <= n; k++) {
        if (n % k != 0) continue;
        long hi = Long.MIN_VALUE, lo = Long.MAX_VALUE;
        for (int s = 0; s < n; s += k) {
            long sum = 0;
            for (int i = s; i < s + k; i++) sum += a[i];
            hi = Math.max(hi, sum); lo = Math.min(lo, sum);
        }
        best = Math.max(best, hi - lo);
    }
    return best;
}`,
        tc: 'O(n · number of divisors)',
        sc: 'O(1)',
        why: 'Already fine in practice. Prefix sums make each group O(1).',
      },
      {
        level: 'optimal',
        name: 'Divisors plus prefix sums',
        idea: 'Build prefix sums once. For each divisor k, the group sums are P[s + k] − P[s].',
        gain: 'Each divisor costs n / k instead of n.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long[] pre = new long[n + 1];
            for (int i = 0; i < n; i++) { st.nextToken(); pre[i + 1] = pre[i] + (long) st.nval; }
            long best = 0;
            for (int k = 1; k <= n; k++) {
                if (n % k != 0) continue;
                long hi = Long.MIN_VALUE, lo = Long.MAX_VALUE;
                for (int s = 0; s < n; s += k) {
                    long sum = pre[s + k] - pre[s];
                    hi = Math.max(hi, sum); lo = Math.min(lo, sum);
                }
                best = Math.max(best, hi - lo);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n log n) roughly (sum of n / k over divisors)',
        sc: 'O(n)',
        why: 'Sums reach 1.5 · 10¹⁴: use long.',
      },
    ],
    edgeCases: ['n = 1: one truck, 0.', 'k = n always gives 0, so the answer is at least 0.'],
    related: ['cf-1690D', '/t/arrays-hashing'],
  },
];
