import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1000, seventh batch. Statements read on Codeforces; all text is our own. */
export const CP31_1000_G: Lesson[] = [
  {
    id: 'cf-1840C',
    gist: 'Count blocks of at least k consecutive days where every day is at most q degrees.',
    example: 'k = 1, q = 3, a = 0 3 −2 5 −4 −4 → 9.',
    intuition:
      'Any day above q breaks things, so the good days form separate runs. Inside a run of length L, every block of length k … L counts. There are L − k + 1 blocks of length k, L − k of length k + 1, and so on down to 1: that adds up to (L − k + 1)(L − k + 2) / 2. Sum this over all runs with L ≥ k.',
    pattern: { name: 'Split into good runs, count blocks per run', signals: ['Count subarrays where every element passes a test', 'Minimum length k', 'Bad elements split the array'] },
    dryRun: {
      input: 'k = 1, q = 3, a = 0 3 −2 5 −4 −4',
      steps: [
        { note: 'Runs of days ≤ 3.', state: 'length 3, then length 2' },
        { note: 'L = 3: 3 · 4 / 2.', state: '6' },
        { note: 'L = 2: 2 · 3 / 2.', state: '3' },
        { note: 'Total.', state: '9' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Check every block',
        idea: 'For each start and each end at least k later, check the maximum.',
        code: java`
long count(long[] a, int k, long q) {
    long c = 0;
    for (int l = 0; l < a.length; l++) {
        long mx = Long.MIN_VALUE;
        for (int r = l; r < a.length; r++) {
            mx = Math.max(mx, a[r]);
            if (mx > q) break;
            if (r - l + 1 >= k) c++;
        }
    }
    return c;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'n reaches 2 · 10⁵, and the answer can reach about 2 · 10¹⁰.',
      },
      {
        level: 'optimal',
        name: 'Runs and a closed formula',
        idea: 'Walk the days counting the current run length L. When a run ends, add (L − k + 1)(L − k + 2) / 2 if L ≥ k.',
        gain: 'One pass and no inner loop.',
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
            st.nextToken(); long q = (long) st.nval;
            long total = 0, run = 0;
            for (int i = 0; i <= n; i++) {
                boolean good = false;
                if (i < n) { st.nextToken(); good = (long) st.nval <= q; }
                if (good) run++;
                else {
                    if (run >= k) total += (run - k + 1) * (run - k + 2) / 2;
                    run = 0;
                }
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(1)',
        why: 'The extra step at i = n closes the last run.',
      },
    ],
    edgeCases: ['No good days: 0.', 'Do not forget the run that reaches the end.', 'Use long for the count.'],
    related: ['cf-1690D', '/t/sliding-window', '/t/two-pointers'],
  },
  {
    id: 'cf-1725B',
    gist: 'Form teams from N players. A team wins if (its strongest power) × (team size) > D. Each player joins at most one team. Maximise wins.',
    example: 'D = 180, powers 90 80 70 60 50 100 → 2.',
    intuition:
      'A team\'s value depends only on its strongest player and its size, so the other members can be the weakest players available. The strongest players need the fewest helpers: a captain of power p needs D / p + 1 people in total. So go from the strongest captain down, and each time take the weakest players to fill out the team, until you run out of people.',
    pattern: { name: 'Strongest leads, weakest fill', signals: ['Groups judged by their best member', 'Maximise the number of groups', 'Sort and use two ends'] },
    dryRun: {
      input: 'D = 180, sorted 100 90 80 70 60 50',
      steps: [
        { note: 'Captain 100: needs 180/100 + 1 = 2.', state: 'used 2, wins 1' },
        { note: 'Captain 90: needs 3.', state: 'used 5, wins 2' },
        { note: 'Captain 80: needs 3, only 1 left.', state: 'stop' },
        { note: 'Answer.', state: '2' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every team assignment',
        idea: 'Give each player a team label (or none), and count winning teams.',
        code: java`
int best = 0;
void assign(long[] p, int[] team, int i, long d) {
    if (i == p.length) {
        Map<Integer, long[]> g = new HashMap<>();
        for (int j = 0; j < p.length; j++) if (team[j] > 0) {
            long[] s = g.computeIfAbsent(team[j], x -> new long[2]);
            s[0] = Math.max(s[0], p[j]); s[1]++;
        }
        int w = 0;
        for (long[] s : g.values()) if (s[0] * s[1] > d) w++;
        best = Math.max(best, w);
        return;
    }
    for (int l = 0; l <= p.length; l++) { team[i] = l; assign(p, team, i + 1, d); }
}`,
        tc: 'O((N + 1)^N)',
        sc: 'O(N)',
        why: 'N reaches 10⁵.',
      },
      {
        level: 'optimal',
        name: 'Sort, then greedy from the top',
        idea: 'Sort descending. For each captain p, need = D / p + 1. If used + need ≤ N, count a win and add need to used; otherwise stop.',
        gain: 'Sorting plus one pass.',
        code: java`
import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer st = new StreamTokenizer(new BufferedReader(new InputStreamReader(System.in)));
        st.nextToken(); int n = (int) st.nval;
        st.nextToken(); long d = (long) st.nval;
        long[] p = new long[n];
        for (int i = 0; i < n; i++) { st.nextToken(); p[i] = (long) st.nval; }
        Arrays.sort(p);
        long used = 0;
        int wins = 0;
        for (int i = n - 1; i >= 0; i--) {
            long need = d / p[i] + 1;
            if (used + need > n) break;
            used += need;
            wins++;
        }
        System.out.println(wins);
    }
}`,
        tc: 'O(N log N)',
        sc: 'O(N)',
        why: 'The captain is counted inside need, and the helpers come from the bottom of the sorted list.',
      },
    ],
    edgeCases: ['p > D alone: a team of one wins.', 'Strictly greater than D, so use D / p + 1, not a ceiling.', 'A single test case per input.'],
    related: ['cf-1876A', '/t/greedy', '/t/sorting'],
  },
];
