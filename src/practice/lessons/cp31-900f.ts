import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 900, sixth batch. Statements read on Codeforces; all text is our own. */
export const CP31_900_F: Lesson[] = [
  {
    id: 'cf-1380A',
    gist: 'In a permutation, find positions i < j < k with p[i] < p[j] > p[k], or say there are none.',
    example: '2 1 4 3 → YES, 2 3 4.',
    intuition:
      'If any such triple exists, look at the largest value between positions i and k. It is bigger than both ends, so it sits strictly inside, and its two neighbours are both smaller. So a triple exists exactly when some element is bigger than both of its neighbours: a local peak. Just scan for one.',
    pattern: { name: 'Shrink the pattern to neighbours', signals: ['Find i < j < k with an up-then-down shape', 'Any answer accepted', 'Permutation (all values distinct)'] },
    dryRun: {
      input: '4 6 1 2 5 3',
      steps: [
        { note: 'Position 2: 4 < 6 > 1.', state: 'peak found' },
        { note: 'Answer.', state: 'YES, 1 2 3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every triple',
        idea: 'Three nested loops over i < j < k.',
        code: java`
int[] find(int[] p) {
    int n = p.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (p[i] < p[j] && p[j] > p[k]) return new int[]{i + 1, j + 1, k + 1};
    return null;
}`,
        tc: 'O(n³)',
        sc: 'O(1)',
        why: 'n = 1000 gives about 1.7 · 10⁸ checks per test.',
      },
      {
        level: 'better',
        name: 'Fix the middle',
        idea: 'For each j, look for any smaller value on the left and on the right (prefix minimum and suffix minimum).',
        gain: 'Prefix and suffix minimums replace the outer loops.',
        code: java`
int[] find(int[] p) {
    int n = p.length;
    int[] sufMin = new int[n + 1]; sufMin[n] = Integer.MAX_VALUE;
    int[] sufAt = new int[n + 1];
    for (int k = n - 1; k >= 0; k--) {
        if (p[k] < sufMin[k + 1]) { sufMin[k] = p[k]; sufAt[k] = k; }
        else { sufMin[k] = sufMin[k + 1]; sufAt[k] = sufAt[k + 1]; }
    }
    int lo = 0;
    for (int j = 1; j < n - 1; j++) {
        if (p[j - 1] < p[lo]) lo = j - 1;
        if (p[lo] < p[j] && sufMin[j + 1] < p[j]) return new int[]{lo + 1, j + 1, sufAt[j + 1] + 1};
    }
    return null;
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'Fast enough, but the peak argument shows you only need the neighbours.',
      },
      {
        level: 'optimal',
        name: 'Find a local peak',
        idea: 'Return j − 1, j, j + 1 for the first j with p[j − 1] < p[j] > p[j + 1].',
        gain: 'No extra arrays.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int t = (int) st.nval;
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            st.nextToken(); int n = (int) st.nval;
            int[] p = new int[n];
            for (int i = 0; i < n; i++) { st.nextToken(); p[i] = (int) st.nval; }
            int found = -1;
            for (int j = 1; j < n - 1 && found < 0; j++)
                if (p[j - 1] < p[j] && p[j] > p[j + 1]) found = j;
            if (found < 0) out.append("NO\n");
            else out.append("YES\n").append(found).append(' ').append(found + 1).append(' ').append(found + 2).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n) for the input',
        why: 'One scan.',
      },
    ],
    edgeCases: ['Strictly increasing, strictly decreasing, or down-then-up (a valley): NO.', 'Print 1-based positions.', 'Any valid triple is accepted, so yours can differ from the sample.'],
    related: ['cses-1645', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1373B',
    gist: 'Alice and Bob take turns deleting two neighbouring different characters ("01" or "10") from a binary string. Whoever cannot move loses. Does Alice win?',
    example: '0011 → NET (two moves, Bob makes the last).',
    intuition:
      'Every move removes one 0 and one 1. While both digits are still present, there is always some place where a 0 touches a 1, so the game never stops early. That means the game lasts exactly min(zeros, ones) moves, no matter how anyone plays. Alice makes the last move when that number is odd.',
    pattern: { name: 'The number of moves is fixed', signals: ['Two-player game', 'Each move removes a fixed amount', 'Players cannot change the length of the game'] },
    dryRun: {
      input: '0011',
      steps: [
        { note: 'Count.', state: 'zeros 2, ones 2' },
        { note: 'Moves in total.', state: 'min = 2' },
        { note: 'Even.', state: 'NET' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Game search',
        idea: 'A position is winning if some move leads to a losing position for the opponent. Recurse with memo on the string.',
        code: java`
Map<String, Boolean> memo = new HashMap<>();
boolean wins(String s) {
    Boolean c = memo.get(s);
    if (c != null) return c;
    boolean w = false;
    for (int i = 0; i + 1 < s.length() && !w; i++)
        if (s.charAt(i) != s.charAt(i + 1) && !wins(s.substring(0, i) + s.substring(i + 2)))
            w = true;
    memo.put(s, w);
    return w;
}`,
        tc: 'Exponential in |s|',
        sc: 'Exponential',
        why: 'Strings of length 100 have too many states. Run it on short strings and you will see only the counts matter.',
      },
      {
        level: 'optimal',
        name: 'Parity of min(zeros, ones)',
        idea: 'DA if min(count of 0, count of 1) is odd, otherwise NET.',
        gain: 'The game has no real choices, so no search is needed.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            String s = br.readLine().trim();
            int zeros = 0;
            for (int i = 0; i < s.length(); i++) if (s.charAt(i) == '0') zeros++;
            int moves = Math.min(zeros, s.length() - zeros);
            out.append(moves % 2 == 1 ? "DA" : "NET").append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(|s|)',
        sc: 'O(1)',
        why: 'One count.',
      },
    ],
    edgeCases: ['Only one kind of digit: no moves, Alice loses.', 'The order of characters never matters, only the counts.'],
    related: ['cf-1606A', '/t/greedy'],
  },
  {
    id: 'cf-1374B',
    gist: 'Turn n into 1. Each move either doubles n or divides it by 6 (only when it divides evenly). Fewest moves, or −1.',
    example: '3 → 2 (×2 gives 6, ÷6 gives 1).',
    intuition:
      'Write n = 2ᵃ · 3ᵇ · rest. Neither move can remove another prime, so rest must be 1. Dividing by 6 removes one 2 and one 3; doubling adds a 2. Every 3 needs its own ÷6, so you need b divisions. Those remove b twos, so you need b − a doublings, which only works if a ≤ b. Total 2b − a.',
    pattern: { name: 'Count prime exponents', signals: ['Multiply and divide by small fixed numbers', 'Reach 1', 'Impossible cases exist'] },
    dryRun: {
      input: '15116544',
      steps: [
        { note: 'Factor out 2s and 3s.', state: 'a = 8, b = 10, rest 1' },
        { note: 'a ≤ b.', state: 'possible' },
        { note: '2b − a.', state: '12' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Breadth-first search over values',
        idea: 'BFS from n with the two moves, capping how large values may grow.',
        code: java`
int bfs(long n, long cap) {
    Map<Long, Integer> dist = new HashMap<>();
    ArrayDeque<Long> q = new ArrayDeque<>();
    dist.put(n, 0); q.add(n);
    while (!q.isEmpty()) {
        long x = q.poll();
        if (x == 1) return dist.get(x);
        long[] next = {x * 2 <= cap ? x * 2 : -1, x % 6 == 0 ? x / 6 : -1};
        for (long y : next)
            if (y > 0 && !dist.containsKey(y)) { dist.put(y, dist.get(x) + 1); q.add(y); }
    }
    return -1;
}`,
        tc: 'Depends on the cap',
        sc: 'Depends on the cap',
        why: 'You have to guess a cap, and the state space is wasteful.',
      },
      {
        level: 'optimal',
        name: 'Exponents of 2 and 3',
        idea: 'Strip 2s (count a) and 3s (count b). If the rest is not 1, or a > b, print −1. Otherwise 2b − a.',
        gain: 'Turns a search into arithmetic.',
        code: java`
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (t-- > 0) {
            long n = Long.parseLong(br.readLine().trim());
            int a = 0, b = 0;
            while (n % 2 == 0) { n /= 2; a++; }
            while (n % 3 == 0) { n /= 3; b++; }
            out.append(n != 1 || a > b ? -1 : 2 * b - a).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(log n)',
        sc: 'O(1)',
        why: 'At most about 30 divisions.',
      },
    ],
    edgeCases: ['n = 1: 0 moves.', 'A pure power of 2 (other than 1): −1, since there is no 3 to pair with.', 'Any other prime factor: −1.'],
    related: ['cf-1475A', '/t/arrays-hashing'],
  },
];
