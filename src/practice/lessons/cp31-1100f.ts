import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1100, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_1100_F: Lesson[] = [
  {
    id: 'cf-1631B',
    gist: 'An operation copies the second half of an even-length block onto its first half. Find the fewest operations to make all elements equal.',
    example: 'a = 4 2 1 3 → 2.',
    intuition:
      'The last element can never change: nothing copies onto it, because it is never in a first half. So everything must become aₙ. Grow a block of equal values from the right end. If the element just before the block already equals aₙ, the block grows by one for free. Otherwise, use the whole block as the second half of one operation, which doubles its length in one move. Doubling is the most one move can do, so greedy is optimal.',
    pattern: { name: 'Fixed anchor, then greedy doubling', signals: ['One position can never change', 'An operation copies a block', 'Fewest operations'] },
    dryRun: {
      input: 'a = 4 2 1 3',
      steps: [
        { note: 'Target 3; block length 1.', state: 'block [3]' },
        { note: '1 ≠ 3: double the block.', state: 'ops 1, block 2' },
        { note: '4 ≠ 3: double again.', state: 'ops 2, block 4 = n' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'BFS over arrays',
        idea: 'Each state is an array; each edge is one operation. BFS until all values are equal.',
        code: java`
int bfs(int[] a) {
    Map<String, Integer> dist = new HashMap<>();
    ArrayDeque<int[]> q = new ArrayDeque<>();
    dist.put(Arrays.toString(a), 0); q.add(a);
    while (!q.isEmpty()) {
        int[] u = q.poll();
        int d = dist.get(Arrays.toString(u));
        if (Arrays.stream(u).distinct().count() == 1) return d;
        for (int l = 0; l < u.length; l++)
            for (int k = 1; l + 2 * k <= u.length; k++) {
                int[] v = u.clone();
                for (int i = 0; i < k; i++) v[l + i] = u[l + k + i];
                if (dist.putIfAbsent(Arrays.toString(v), d + 1) == null) q.add(v);
            }
    }
    return -1;
}`,
        tc: 'Exponential',
        sc: 'Exponential',
        why: 'Good only for checking the greedy on tiny arrays.',
      },
      {
        level: 'optimal',
        name: 'Grow from the right, double when stuck',
        idea: 'len = 1. While len < n: if a[n − 1 − len] equals the target, len++; else ops++ and len *= 2.',
        gain: 'Each operation at least doubles the block, so there are at most log n of them.',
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
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            int target = a[n - 1], len = 1, ops = 0;
            while (len < n) {
                if (a[n - 1 - len] == target) len++;
                else { ops++; len *= 2; }
            }
            out.append(ops).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The block only grows, so the loop runs at most n times.',
      },
    ],
    edgeCases: ['n = 1: 0.', 'Already all equal: 0.', 'Doubling may overshoot n; that still counts as one operation.'],
    related: ['cf-1899C', '/t/greedy'],
  },
  {
    id: 'cf-1618C',
    gist: 'Pick d so that elements divisible by d and elements not divisible by d alternate. Print any such d, or 0.',
    example: 'a = 100 10 200 → 100.',
    intuition:
      'Alternating colours means either all even positions are divisible and all odd positions are not, or the reverse. In the first case, d must divide every even-position value, so try their gcd g. Any valid d must divide g, so if some odd-position value is a multiple of g, it is a multiple of d too. That makes g the best candidate for this case. Check that no odd-position value is a multiple of it. If that fails, try the same with the roles swapped.',
    pattern: { name: 'gcd of one group, check the other', signals: ['Divisible or not, alternating', 'Values up to 10¹⁸', 'Any valid d'] },
    dryRun: {
      input: 'a = 1 2 3 4 5',
      steps: [
        { note: 'Even positions: 1, 3, 5.', state: 'gcd 1, but 2 is divisible by 1 → fail' },
        { note: 'Odd positions: 2, 4.', state: 'gcd 2' },
        { note: 'Is 1, 3 or 5 divisible by 2?', state: 'no → answer 2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every d',
        idea: 'Test d = 1, 2, … up to the maximum value.',
        code: java`
long find(long[] a) {
    long mx = Arrays.stream(a).max().getAsLong();
    for (long d = 1; d <= mx + 1; d++) if (alternates(a, d)) return d;
    return 0;
}`,
        tc: 'O(n · max a)',
        sc: 'O(1)',
        why: 'Values reach 10¹⁸.',
      },
      {
        level: 'optimal',
        name: 'Two candidates: gcd of each parity group',
        idea: 'd₀ = gcd of positions 0, 2, 4…; valid if no position 1, 3, 5… is a multiple of d₀. Otherwise d₁ = gcd of positions 1, 3, 5…, checked against the even ones. Else 0.',
        gain: 'Only two candidates are ever needed.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            int n = Integer.parseInt(br.readLine().trim());
            StringTokenizer st = new StringTokenizer(br.readLine());
            long[] a = new long[n];
            for (int i = 0; i < n; i++) a[i] = Long.parseLong(st.nextToken());
            long ans = 0;
            for (int start = 0; start < 2 && ans == 0; start++) {
                long g = 0;
                for (int i = start; i < n; i += 2) g = gcd(g, a[i]);
                boolean ok = true;
                for (int i = 1 - start; i < n; i += 2) if (a[i] % g == 0) { ok = false; break; }
                if (ok) ans = g;
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }

    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }
}`,
        tc: 'O(n log max a)',
        sc: 'O(n)',
        why: 'Values up to 10¹⁸ fit in long, so read them with Long.parseLong.',
      },
    ],
    edgeCases: ['A gcd of 1 divides everything, so that side fails.', 'Equal neighbours with one divisible always break the pattern.', 'Do not use StreamTokenizer: it loses precision past 2⁵³.'],
    related: ['cf-1780B', 'cf-1826B', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1610B',
    gist: 'Choose one value x and delete any of its occurrences. Can the array become a palindrome?',
    example: 'a = 1 4 4 1 4 → YES (delete the last 4).',
    intuition:
      'Match from both ends while the ends agree. At the first mismatch, a[i] ≠ a[j], one of the two has to be deleted, so x is a[i] or a[j]. Deleting every copy of x is never worse than deleting some: if keeping a copy works, so does removing all of them, since the rest is still matched the same way. So test the two arrays with all a[i] removed and with all a[j] removed.',
    pattern: { name: 'Two-pointer palindrome with one forced choice', signals: ['Palindrome after deletions', 'Deletions limited to one value', 'First mismatch decides the candidates'] },
    dryRun: {
      input: 'a = 1 4 4 1 4',
      steps: [
        { note: 'Ends: 1 vs 4 differ at once.', state: 'candidates 1 or 4' },
        { note: 'Remove all 1s.', state: '4 4 4 → palindrome' },
        { note: 'Done.', state: 'YES' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every value, every subset of its copies',
        idea: 'For each x, try deleting each subset of its occurrences.',
        code: java`
// for each value x with positions P:
//   for each subset S of P: remove S, check palindrome`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential in the count of one value.',
      },
      {
        level: 'better',
        name: 'Every value, remove all copies',
        idea: 'For each distinct x, delete all its copies and check.',
        gain: 'Removing all copies is never worse.',
        code: java`
// for each distinct x: if isPalindrome(a without x) return true;`,
        tc: 'O(n²)',
        sc: 'O(n)',
        why: 'Up to n distinct values.',
      },
      {
        level: 'optimal',
        name: 'First mismatch gives two candidates',
        idea: 'Move i and j inward while equal. At the first mismatch, check a palindrome skipping a[i], then skipping a[j].',
        gain: 'Only two values can work, so two linear checks suffice.',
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
            int[] a = new int[n];
            for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
            int i = 0, j = n - 1;
            while (i < j && a[i] == a[j]) { i++; j--; }
            boolean ok = i >= j || palindromeWithout(a, a[i]) || palindromeWithout(a, a[j]);
            out.append(ok ? "YES" : "NO").append('\n');
        }
        System.out.print(out);
    }

    static boolean palindromeWithout(int[] a, int x) {
        int i = 0, j = a.length - 1;
        while (i < j) {
            if (a[i] == x) { i++; continue; }
            if (a[j] == x) { j--; continue; }
            if (a[i] != a[j]) return false;
            i++; j--;
        }
        return true;
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Skipping x with pointers avoids building new arrays.',
      },
    ],
    edgeCases: ['n = 1 or already a palindrome: YES.', 'An empty result counts as a palindrome.', 'Try both a[i] and a[j]; one may fail while the other works.'],
    related: ['cf-1826B', '/t/two-pointers'],
  },
  {
    id: 'cf-1511C',
    gist: 'A deck of up to 3·10⁵ cards, at most 50 colours. For each query colour, print the position of its topmost card and move that card to the top.',
    example: 'colours 2 1 1 4 3 3 1, queries 3 2 1 1 4 → 5 2 3 1 5.',
    intuition:
      'Only the topmost card of each colour ever matters, because the query always takes the top one and puts it at position 1, where it stays the top of its colour. So keep 50 numbers: the current top position of each colour. On a query for c at position p, every colour whose top is above p shifts down by one, and c becomes 1. Colours below p are unaffected.',
    pattern: { name: 'Track only what queries can see (small alphabet)', signals: ['At most 50 colours', 'Move-to-front queries', 'n and q up to 3·10⁵'] },
    dryRun: {
      input: 'tops: 2→1, 1→2, 4→4, 3→5; query 3',
      steps: [
        { note: 'Print pos[3].', state: '5' },
        { note: 'Colours above 5 shift down.', state: '2→2, 1→3, 4→5' },
        { note: 'Colour 3 moves to the top.', state: '3→1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Simulate the deck',
        idea: 'Keep the full list, find the first card of colour c, remove it and insert it at the front.',
        code: java`
List<Integer> deck = new ArrayList<>(colours);
for (int c : queries) {
    int i = deck.indexOf(c);
    out.add(i + 1);
    deck.add(0, deck.remove(i));
}`,
        tc: 'O(n · q)',
        sc: 'O(n)',
        why: '9·10¹⁰ steps in the worst case.',
      },
      {
        level: 'optimal',
        name: 'Top position per colour',
        idea: 'pos[c] = first index of c. Per query: print p = pos[c], add 1 to every pos[k] < p, set pos[c] = 1.',
        gain: 'Each query touches 50 numbers instead of the whole deck.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        in.nextToken();
        int n = (int) in.nval;
        in.nextToken();
        int q = (int) in.nval;
        int[] pos = new int[51];
        for (int i = 1; i <= n; i++) {
            in.nextToken();
            int c = (int) in.nval;
            if (pos[c] == 0) pos[c] = i;
        }
        StringBuilder out = new StringBuilder();
        for (int j = 0; j < q; j++) {
            in.nextToken();
            int c = (int) in.nval;
            int p = pos[c];
            out.append(p).append(j + 1 < q ? ' ' : '\n');
            for (int k = 1; k <= 50; k++) if (pos[k] != 0 && pos[k] < p) pos[k]++;
            pos[c] = 1;
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n + 50 · q)',
        sc: 'O(50)',
        why: 'Colours that never appear keep 0 and are skipped.',
      },
    ],
    edgeCases: ['The same colour twice in a row: second answer is 1.', 'Colours absent from the deck are never queried.', 'Only first occurrences matter when reading the deck.'],
    related: ['cses-1749', '/t/arrays-hashing'],
  },
];
