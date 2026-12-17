import { java } from '../../content/util';
import type { Lesson } from './types';

/** CP-31, rating 1200, second batch. Statements read on Codeforces; all text is our own. */
export const CP31_1200_B: Lesson[] = [
  {
    id: 'cf-1848B',
    gist: 'Planks have colours. Walk across stepping only on one colour; you may repaint one plank first. Minimise the largest number of planks skipped in one step.',
    example: 'colours 1 2 3 3 3 2 1 → 1.',
    intuition:
      'Fix a colour and list the gaps between its planks, including the stretch before the first and after the last. The largest gap decides the answer. Repainting one plank in the middle of the largest gap g splits it into two parts of at most g/2 (rounded down). After that, the worst step is the larger of g/2 and the second-largest gap. Compute this for every colour and take the smallest.',
    pattern: { name: 'Largest and second-largest gap per group', signals: ['Minimise the maximum gap', 'One modification allowed', 'Group positions by value'] },
    dryRun: {
      input: 'colour 3 at positions 3, 4, 5 of 7',
      steps: [
        { note: 'Gaps: before 3, between, after 5.', state: '2, 0, 0, 2' },
        { note: 'Largest 2, second 2.', state: 'max(2 / 2, 2) = 2' },
        { note: 'Colour 1 at 1 and 7: gaps 0, 5, 0.', state: 'max(5 / 2, 0) = 2' },
        { note: 'Colour 2 at 2 and 6: gaps 1, 3, 1.', state: 'max(3 / 2, 1) = 1 → answer 1' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try every repaint',
        idea: 'For each plank and each new colour (plus no repaint), compute every colour\'s largest gap.',
        code: java`
// for each array d among {c} ∪ {c with one plank repainted}:
//   for each colour: answer = min(answer, largest gap of that colour in d)`,
        tc: 'O(n² · k)',
        sc: 'O(n)',
        why: 'Each of n · k repaints costs a full scan.',
      },
      {
        level: 'optimal',
        name: 'Two largest gaps per colour',
        idea: 'Track for each colour its last position and its two largest gaps. Finish with the gap to n + 1, then take min over colours of max(g1 / 2, g2).',
        gain: 'The best repaint for a colour always splits its largest gap, so no search is needed.',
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
            in.nextToken();
            int k = (int) in.nval;
            int[] last = new int[k + 1], g1 = new int[k + 1], g2 = new int[k + 1];
            for (int i = 1; i <= n; i++) {
                in.nextToken();
                int c = (int) in.nval;
                add(g1, g2, c, i - last[c] - 1);
                last[c] = i;
            }
            int best = Integer.MAX_VALUE;
            for (int c = 1; c <= k; c++) {
                add(g1, g2, c, n - last[c]);
                best = Math.min(best, Math.max(g1[c] / 2, g2[c]));
            }
            out.append(best).append('\n');
        }
        System.out.print(out);
    }

    static void add(int[] g1, int[] g2, int c, int gap) {
        if (gap > g1[c]) { g2[c] = g1[c]; g1[c] = gap; }
        else if (gap > g2[c]) g2[c] = gap;
    }
}`,
        tc: 'O(n + k)',
        sc: 'O(k)',
        why: 'A colour that never appears has one gap of n, which gives n / 2 and never beats a real colour wrongly.',
      },
    ],
    edgeCases: ['All planks one colour: 0.', 'A colour missing entirely: its only gap is n, so repainting one plank gives n / 2.', 'Remember the gap after the last plank.'],
    related: ['cf-1690D', '/t/arrays-hashing', '/t/greedy'],
  },
  {
    id: 'cf-1832C',
    gist: 'Contrast is the sum of |differences| between neighbours. Find the shortest subsequence with the same contrast.',
    example: 'a = 5 4 2 1 0 0 4 → 3 (keep 5, 0, 4).',
    intuition:
      'On a stretch that only goes down (or only up), the middle values add nothing: |5 − 4| + |4 − 2| = |5 − 2|. Equal neighbours add 0 too. So remove repeated values, then keep only the turning points: the two ends and every peak or valley. Removing a turning point would shorten the path, so they are all needed. If everything is one value, the answer is 1.',
    pattern: { name: 'Compress monotone runs to their turning points', signals: ['Sum of absolute adjacent differences', 'Delete elements while keeping the sum', 'Shortest result'] },
    dryRun: {
      input: 'a = 5 4 2 1 0 0 4',
      steps: [
        { note: 'Drop repeated neighbours.', state: '5 4 2 1 0 4' },
        { note: 'Turning points: ends 5 and 4, valley 0.', state: '5 0 4' },
        { note: 'Count.', state: '3' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Try subsequences by size',
        idea: 'For each size s from 1 up, check every subsequence of size s for the same contrast.',
        code: java`
// for s = 1..n: for each subset of size s (in order): if contrast(sub) == contrast(a) return s`,
        tc: 'O(2ⁿ · n)',
        sc: 'O(n)',
        why: 'Exponential.',
      },
      {
        level: 'optimal',
        name: 'Count peaks and valleys',
        idea: 'Skip equal neighbours. Count the ends (2) plus every middle value where the direction changes. If only one distinct run remains, print 1.',
        gain: 'The triangle equality on monotone runs means the turning points are both enough and necessary.',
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
            int[] b = new int[n];
            int m = 0;
            for (int i = 0; i < n; i++) {
                in.nextToken();
                int v = (int) in.nval;
                if (m == 0 || b[m - 1] != v) b[m++] = v;
            }
            if (m == 1) { out.append(1).append('\n'); continue; }
            int count = 2;
            for (int i = 1; i < m - 1; i++) {
                boolean up = b[i] > b[i - 1], nextUp = b[i + 1] > b[i];
                if (up != nextUp) count++;
            }
            out.append(count).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'After removing repeats, neighbours always differ, so "up" is a clean yes or no.',
      },
    ],
    edgeCases: ['All equal: 1.', 'Two different values: 2.', 'Repeats in the middle of a run must be removed first, or they look like turning points.'],
    related: ['cf-1690D', '/t/arrays-hashing'],
  },
  {
    id: 'cf-1808B',
    gist: 'n cards, each with m numbers. Sum the Manhattan distance between every pair of cards.',
    example: 'cards (1,2,3), (3,2,1), (1,2,1), (4,2,7) → 31.',
    intuition:
      'Manhattan distance adds up column by column, so treat each column separately. Within one column, sort the values. The i-th smallest (0-based) is the larger one in i pairs and the smaller one in n − 1 − i pairs, so it contributes v · i − v · (n − 1 − i) = v · (2i − n + 1). Add that over all values and all columns.',
    pattern: { name: 'Sum of pairwise |differences| via sorting', signals: ['Sum over all pairs', 'Absolute differences', 'Distance splits into independent coordinates'] },
    dryRun: {
      input: 'column 3 of the example: 3, 1, 1, 7',
      steps: [
        { note: 'Sort.', state: '1, 1, 3, 7' },
        { note: 'Weights 2i − 3.', state: '−3, −1, 1, 3' },
        { note: 'Sum v · weight.', state: '−3 − 1 + 3 + 21 = 20' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every pair of cards',
        idea: 'For each pair, add the distance over all m columns.',
        code: java`
long total(int[][] c) {
    long s = 0;
    for (int i = 0; i < c.length; i++)
        for (int j = i + 1; j < c.length; j++)
            for (int k = 0; k < c[0].length; k++) s += Math.abs(c[i][k] - c[j][k]);
    return s;
}`,
        tc: 'O(n² · m)',
        sc: 'O(1)',
        why: 'With n = 3·10⁵ and m = 1, that is 4.5·10¹⁰ pairs.',
      },
      {
        level: 'optimal',
        name: 'Sort each column, weight by rank',
        idea: 'For every column, sort it and add v · (2i − n + 1) for each value.',
        gain: 'Each value\'s contribution depends only on how many values are below and above it.',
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
            int m = (int) in.nval;
            int[][] col = new int[m][n];
            for (int i = 0; i < n; i++)
                for (int j = 0; j < m; j++) { in.nextToken(); col[j][i] = (int) in.nval; }
            long total = 0;
            for (int j = 0; j < m; j++) {
                Arrays.sort(col[j]);
                for (int i = 0; i < n; i++) total += (long) col[j][i] * (2L * i - n + 1);
            }
            out.append(total).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n · m · log n)',
        sc: 'O(n · m)',
        why: 'The total can reach about 10¹⁶, so use long for every product.',
      },
    ],
    edgeCases: ['n = 1: no pairs, 0.', 'Store by column so each column can be sorted on its own.', 'Cast before multiplying, or v · (2i − n + 1) overflows int.'],
    related: ['cses-1074', '/t/sorting'],
  },
  {
    id: 'cf-1793C',
    gist: 'In a permutation, find a segment where neither end is the segment\'s minimum or maximum, or print −1.',
    example: 'a = 2 1 4 3 → 1 4.',
    intuition:
      'Start with the whole array; its minimum is 1 and maximum is n. If an end holds the current minimum or maximum, that end can never work (any segment starting there still has it as an extreme), so drop it and update the minimum or maximum of what remains. Because it is a permutation, the remaining values are exactly lo … hi, so the new extremes are just lo + 1 or hi − 1. Stop when neither end is an extreme.',
    pattern: { name: 'Shrink from both ends with two pointers', signals: ['Condition about segment ends', 'Permutation, so min and max are easy to track', 'Any valid segment'] },
    viz: 'two-pointers',
    dryRun: {
      input: 'a = 1 3 2 4 6 5 7',
      steps: [
        { note: 'l = 1, value 1 is the minimum.', state: 'drop it, lo = 2' },
        { note: 'l = 2 holds 3, r = 7 holds 7 = max.', state: 'drop right, hi = 6' },
        { note: 'Now ends hold 3 and 5; lo = 2, hi = 6.', state: 'neither is extreme → 2 6' },
      ],
    },
    approaches: [
      {
        level: 'brute',
        name: 'Every segment',
        idea: 'For each (l, r), compute min and max of the segment and check both ends.',
        code: java`
int[] find(int[] a) {
    int n = a.length;
    for (int l = 0; l < n; l++) {
        int mn = a[l], mx = a[l];
        for (int r = l; r < n; r++) {
            mn = Math.min(mn, a[r]); mx = Math.max(mx, a[r]);
            if (a[l] != mn && a[l] != mx && a[r] != mn && a[r] != mx) return new int[]{l + 1, r + 1};
        }
    }
    return null;
}`,
        tc: 'O(n²)',
        sc: 'O(1)',
        why: 'Too slow for n = 2·10⁵.',
      },
      {
        level: 'optimal',
        name: 'Two pointers with running min and max',
        idea: 'l = 1, r = n, lo = 1, hi = n. While l ≤ r: drop an end equal to lo or hi and update it; otherwise print l and r.',
        gain: 'Each step removes one element, so the whole search is linear.',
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
            int l = 0, r = n - 1, lo = 1, hi = n;
            String ans = "-1";
            while (l <= r) {
                if (a[l] == lo) { l++; lo++; }
                else if (a[l] == hi) { l++; hi--; }
                else if (a[r] == lo) { r--; lo++; }
                else if (a[r] == hi) { r--; hi--; }
                else { ans = (l + 1) + " " + (r + 1); break; }
            }
            out.append(ans).append('\n');
        }
        System.out.print(out);
    }
}`,
        tc: 'O(n)',
        sc: 'O(n)',
        why: 'The remaining values are always exactly lo … hi, so the extremes never need recomputing.',
      },
    ],
    edgeCases: ['Sorted or reverse sorted: −1.', 'n ≤ 3: always −1.', 'Any valid segment is accepted, so this may differ from other answers.'],
    related: ['cf-1610B', '/t/two-pointers'],
  },
];
