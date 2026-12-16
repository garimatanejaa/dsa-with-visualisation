import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_F: Lesson[] = [
  {
    id: 'cf-1765M',
    gist: 'Split n into a + b (both positive) so that lcm(a, b) is as small as possible.',
    example: '9 → 3 6 (lcm 6).',
    intuition:
      'If a divides b, the lcm is just b, which is as small as it gets for that split. For a to divide b = n − a, a must divide n. To make b = n − a small, a should be as large as possible: the biggest proper divisor of n, which is n / p for the smallest prime factor p. If n is prime, the only proper divisor is 1, so 1 and n − 1.',
    pattern: { name: 'Largest proper divisor via the smallest prime factor', signals: ['a + b = n with a gcd or lcm goal', 'n up to 10⁹', 'Trial division up to √n'] },
    dryRun: {
      input: 'n = 10',
      steps: [
        { note: 'Smallest prime factor.', state: '2' },
        { note: 'a = 10 / 2.', state: '5' },
        { note: 'b = 10 − 5.', state: '5 5, lcm 5' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every split',
        idea: 'For a = 1 … n − 1, compute lcm(a, n − a) and keep the smallest.',
        code: java`
long[] split(long n) {
    long bestA = 1, best = Long.MAX_VALUE;
    for (long a = 1; a < n; a++) {
        long b = n - a, l = a / gcd(a, b) * b;
        if (l < best) { best = l; bestA = a; }
    }
    return new long[]{bestA, n - bestA};
}`,
        tc: 'O(n log n)',
        sc: 'O(1)',
        why: 'n reaches 10⁹.',
      },
      {
        level: 'optimal',
        name: 'n / smallest prime factor',
        idea: 'Find the smallest p ≥ 2 dividing n with p² ≤ n. If none, print 1 and n − 1. Else a = n / p, b = n − a.',
        gain: 'O(√n) trial division.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            long p = -1;
            for (long i = 2; i * i <= n; i++) if (n % i == 0) { p = i; break; }
            long a = p == -1 ? 1 : n / p;
            out.append(a).append(' ').append(n - a).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(√n)',
        sc: 'O(1)',
        why: 'About 3 · 10⁴ steps per test.',
      },
    ],
    edgeCases: ['n prime: 1 and n − 1.', 'n even: n/2 and n/2.', 'n = 2: 1 1.'],
    related: ['cf-1474B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1691B',
    gist: 'Students with sorted shoe sizes swap shoes. Nobody keeps their own pair, and everyone gets a size at least their own. Print a valid swap or −1.',
    example: 'sizes 1 1 1 1 1 → 5 1 2 3 4.',
    intuition:
      'Shoes can only go to someone with the same or smaller size. Look at the largest size: those shoes must stay among students of that exact size, and the same holds group by group going down. So each group of equal sizes must swap among itself. A group of one person cannot, so −1. A group of two or more can rotate: everyone takes the next person\'s shoes.',
    pattern: { name: 'Rotate inside equal groups', signals: ['Derangement with an order constraint', 'Sorted input with repeats', 'Any valid permutation accepted'] },
    dryRun: {
      input: '1 1 2 2 2',
      steps: [
        { note: 'Groups.', state: '[1, 2] and [3, 4, 5]' },
        { note: 'Rotate first group.', state: '2 1' },
        { note: 'Rotate second group.', state: '5 3 4' },
        { note: 'Answer.', state: '2 1 5 3 4' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every permutation',
        idea: 'Check each permutation for p[i] ≠ i and s[p[i]] ≥ s[i].',
        code: java`
boolean ok(int[] p, long[] s) {
    for (int i = 0; i < p.length; i++)
        if (p[i] == i || s[p[i]] < s[i]) return false;
    return true;
}
// Generate permutations of 0..n-1 and return the first with ok(p, s).`,
        tc: 'O(n! · n)',
        sc: 'O(n)',
        why: 'n reaches 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Group by size and rotate',
        idea: 'Split into runs of equal size. Any run of length 1 gives −1. Otherwise, inside a run l … r, give l the shoes of r and each other i the shoes of i − 1.',
        gain: 'Linear, and the group argument proves −1 is right when it happens.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long[] s = new long[n];
            for (int i = 0; i < n; i++) { st.nextToken(); s[i] = (long) st.nval; }
            int[] p = new int[n];
            boolean bad = false;
            for (int i = 0; i < n && !bad; ) {
                int j = i;
                while (j < n && s[j] == s[i]) j++;
                if (j - i == 1) bad = true;
                else {
                    p[i] = j;                                // 1-based index of the run's last student
                    for (int k = i + 1; k < j; k++) p[k] = k; // 1-based index of the previous student
                }
                i = j;
            }
            if (bad) { out.append(-1).append('\n'); continue; }
            for (int i = 0; i < n; i++) out.append(p[i]).append(i + 1 < n ? ' ' : '\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'One pass over the runs.',
      },
    ],
    edgeCases: ['n = 1: −1.', 'All sizes different: −1.', 'Sizes up to 10⁹ still fit in a double exactly, so StreamTokenizer is safe.'],
    related: ['cf-1312B', '/t/greedy'],
  },
  {
    id: 'cf-1859B',
    gist: 'Several arrays. From each you may move at most one number to another array. Maximise the sum of the arrays\' minimums.',
    example: '[1 2], [4 3] → 5.',
    intuition:
      'Only the smallest and second-smallest of each array matter. Moving an array\'s smallest away lifts its minimum to its second-smallest. So send every array\'s smallest into one chosen array. That array\'s minimum becomes the overall smallest number, which you lose anyway. Pick as the receiver the array whose second-smallest is lowest, so you give up the least. Answer = Σ second-smallest − min(second-smallest) + min(smallest).',
    pattern: { name: 'Pile all the bad values into one place', signals: ['Sum of minimums', 'Move one element per group', 'Only the two smallest per group matter'] },
    dryRun: {
      input: '[1001 7 1007 5], [8 11 6], [2 9]',
      steps: [
        { note: 'Smallest, second.', state: '(5, 7), (6, 8), (2, 9)' },
        { note: 'Σ second.', state: '24' },
        { note: 'Receiver: lowest second is 7.', state: '24 − 7 + 2' },
        { note: 'Answer.', state: '19' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every set of moves',
        idea: 'For each array, choose to move nothing or move one element to some other array; evaluate the sum of minimums.',
        code: java`
// For each array i: option "keep", or move element j to array k ≠ i.
// Enumerate all combinations, rebuild the arrays, and sum their minimums.
// The number of combinations is the product over i of (1 + m_i · (n − 1)).
long beauty(List<List<Long>> arrays) {
    long s = 0;
    for (List<Long> a : arrays) s += Collections.min(a);
    return s;
}`,
        tc: 'Exponential',
        sc: 'O(total size)',
        why: 'Only usable to confirm the formula on tiny cases.',
      },
      {
        level: 'optimal',
        name: 'Two smallest per array',
        idea: 'Track each array\'s smallest and second-smallest. Answer = Σ second − min(second) + min(smallest).',
        gain: 'One pass, no sorting.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            long sumSecond = 0, minFirst = Long.MAX_VALUE, minSecond = Long.MAX_VALUE;
            for (int i = 0; i < n; i++) {
                st.nextToken(); int m = (int) st.nval;
                long a = Long.MAX_VALUE, b = Long.MAX_VALUE;
                for (int j = 0; j < m; j++) {
                    st.nextToken(); long v = (long) st.nval;
                    if (v < a) { b = a; a = v; } else if (v < b) b = v;
                }
                sumSecond += b;
                minFirst = Math.min(minFirst, a);
                minSecond = Math.min(minSecond, b);
            }
            out.append(sumSecond - minSecond + minFirst).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(total size)',
        sc: 'O(1)',
        why: 'Keeps two numbers per array.',
      },
    ],
    edgeCases: ['n = 1: nowhere to move, the answer is just the minimum.', 'Sum up to 2.5 · 10¹³: use long.'],
    related: ['cf-1876A', '/t/greedy'],
  },
  {
    id: 'cf-1791D',
    gist: 'Cut s into a non-empty prefix and suffix. Maximise (distinct letters in the prefix) + (distinct letters in the suffix).',
    example: 'abcabcd → 7 (abc | abcd).',
    intuition:
      'Compute, for every cut, how many different letters are on the left and on the right. Left counts grow as you walk forward; right counts grow as you walk backward. Fill one array from the left, then walk from the right with a running set, and add.',
    pattern: { name: 'Prefix and suffix counts', signals: ['Split into two parts', 'Count distinct items in each part', 'Try every cut'] },
    dryRun: {
      input: 'aazz',
      steps: [
        { note: 'Prefix distinct.', state: '1 1 2 2' },
        { note: 'Cut after 1: a | azz.', state: '1 + 2 = 3' },
        { note: 'Cut after 2: aa | zz.', state: '1 + 1 = 2' },
        { note: 'Best.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Count both sides for every cut',
        idea: 'For each cut, build both sets from scratch.',
        code: java`
int best(String s) {
    int best = 0;
    for (int cut = 1; cut < s.length(); cut++) {
        Set<Character> l = new HashSet<>(), r = new HashSet<>();
        for (int i = 0; i < cut; i++) l.add(s.charAt(i));
        for (int i = cut; i < s.length(); i++) r.add(s.charAt(i));
        best = Math.max(best, l.size() + r.size());
    }
    return best;
}`,
        tc: 'O(n²)',
        sc: 'O(26)',
        why: 'n reaches 2 · 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Prefix array plus a running suffix set',
        idea: 'pre[i] = distinct in s[0..i]. Walk i from n − 1 down to 1 adding s[i] to a seen array; answer = max(pre[i − 1] + seen count).',
        gain: 'Each letter is looked at twice.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            String s = br.readLine().trim();
            int[] pre = new int[n];
            boolean[] seen = new boolean[26];
            int cnt = 0;
            for (int i = 0; i < n; i++) {
                if (!seen[s.charAt(i) - 'a']) { seen[s.charAt(i) - 'a'] = true; cnt++; }
                pre[i] = cnt;
            }
            seen = new boolean[26];
            cnt = 0;
            int best = 0;
            for (int i = n - 1; i >= 1; i--) {
                if (!seen[s.charAt(i) - 'a']) { seen[s.charAt(i) - 'a'] = true; cnt++; }
                best = Math.max(best, pre[i - 1] + cnt);
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Two linear passes with a 26-slot array.',
      },
    ],
    edgeCases: ['All letters equal: 2.', 'Both parts must be non-empty, so the cut runs from 1 to n − 1.'],
    related: ['cf-1831B', '/t/arrays-hashing'],
  },
];
