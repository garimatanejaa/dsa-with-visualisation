import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_ARR = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

// n, then n lines "x y"
const READ_PAIRS = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[][] iv = new int[n][2];
        for (int i = 0; i < n; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            iv[i][0] = Integer.parseInt(st.nextToken());
            iv[i][1] = Integer.parseInt(st.nextToken());
        }`;

export const A2Z_GREEDY_B: Lesson[] = [
  {
    id: 'a2z-min-platforms',
    gist: 'Given arrival and departure times of trains at a station, find the fewest platforms so no train waits. A train that arrives at the same minute another departs still needs its own platform. Here the program reads n (up to 10⁵), the arrival times on one line and the matching departure times on the next (as HHMM numbers), and prints the count.',
    example: 'arrive 900 940 950 1100 1500 1800, depart 910 1200 1120 1130 1900 2000 → 3.',
    intuition: 'The answer is the most trains present at one moment. Which train leaves when does not matter, only the times. Sort arrivals and departures separately and sweep through time: an arrival adds a train, a departure removes one. On a tie, process the arrival first, because the departing train is still there.',
    pattern: { name: 'Sweep sorted starts and ends', signals: ['Most overlapping intervals at once', 'Resources needed at the peak'] },
    viz: 'activity',
    dryRun: {
      input: 'arr 900 940 950 1100, dep 910 1120 1130 1200',
      steps: [
        { note: '900 arrive: 1. 910 leave: 0. 940 arrive: 1. 950 arrive: 2.', state: 'peak 2' },
        { note: '1100 arrive: 3.', state: 'peak 3' },
        { note: 'Departures follow: 2, 1, 0.', state: '3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count overlaps per train', idea: 'For each train, count trains overlapping its interval.', code: java`
for (int i = 0; i < n; i++) { int c = 1; for (int j = 0; j < n; j++) if (j != i && arr[j] <= dep[i] && arr[i] <= dep[j]) c++; best = Math.max(best, c); }`, tc: 'O(n²)', sc: 'O(1)', why: 'Pairwise checks; overlap with every other train is not the same as present at once, so it can even overcount.' },
      { level: 'optimal', name: 'Two sorted lists, one sweep', idea: 'Arrival first on ties.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] arr = new int[n], dep = new int[n];
        StringTokenizer st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) arr[i] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) dep[i] = Integer.parseInt(st.nextToken());
        Arrays.sort(arr);
        Arrays.sort(dep);
        int i = 0, j = 0, now = 0, best = 0;
        while (i < n) {
            if (arr[i] <= dep[j]) { now++; i++; best = Math.max(best, now); }   // arrival first on a tie
            else { now--; j++; }
        }
        System.out.println(best);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Two sorts and a merge-like sweep.', gain: 'Separating the lists is safe: only counts matter, not which train is which.' },
    ],
    edgeCases: ['Equal arrival and departure: both on the station at once here.', 'All trains disjoint: 1.'],
    related: ['a2z-n-meetings', 'a2z-non-overlapping-intervals', '/t/greedy'],
  },
  {
    id: 'a2z-job-sequencing',
    gist: 'Each job takes one unit of time, has a deadline and a profit, and earns its profit only if it finishes by its deadline. Only one job runs at a time. Find the number of jobs done and the most total profit. Here the program reads n (up to 10⁵), then n lines “deadline profit”, and prints the count and the profit.',
    example: '(4, 20), (1, 10), (1, 40), (1, 30) → 2 60.',
    intuition: 'Consider jobs from the most profitable down. Put each job in the latest free slot at or before its deadline: that keeps earlier slots open for jobs with tighter deadlines. If no slot is free, skip it. Finding the latest free slot quickly is a disjoint-set trick: each slot points to the next free slot to its left.',
    pattern: { name: 'Greedy by profit, latest free slot', signals: ['Unit-time jobs with deadlines', 'Maximise profit'] },
    dryRun: {
      input: '(4, 20), (1, 10), (1, 40), (1, 30)',
      steps: [
        { note: 'By profit: 40 (d1), 30 (d1), 20 (d4), 10 (d1).', state: '' },
        { note: '40 → slot 1. 30: slot 1 taken, none before. Skip.', state: '40' },
        { note: '20 → slot 4. 10: skip.', state: '2 jobs, 60' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all subsets', idea: 'Check each subset can be scheduled by deadline.', code: java`
// 2^n subsets, each sorted by deadline and checked`, tc: 'O(2ⁿ · n log n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'Greedy with a linear slot scan', idea: 'From the deadline, walk left to a free slot.', code: java`
for (int[] job : byProfit) for (int t = Math.min(job[0], maxD); t >= 1; t--) if (!used[t]) { used[t] = true; cnt++; sum += job[1]; break; }`, tc: 'O(n · max deadline)', sc: 'O(max deadline)', why: 'Each job may scan many slots.' },
      { level: 'optimal', name: 'Greedy with a disjoint set of free slots', idea: 'find(t) gives the latest free slot ≤ t; after using it, link it to t − 1.', code: prog(HEAD, java`
    static int[] parent;
    static int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }

    public static void main(String[] args) throws IOException {`, READ_PAIRS, java`
        Arrays.sort(iv, (x, y) -> Integer.compare(y[1], x[1]));   // most profit first
        int maxD = 0;
        for (int[] job : iv) maxD = Math.max(maxD, Math.min(job[0], n));   // deadlines beyond n never matter
        parent = new int[maxD + 1];
        for (int i = 0; i <= maxD; i++) parent[i] = i;             // slot 0 means none free
        int count = 0;
        long profit = 0;
        for (int[] job : iv) {
            int slot = find(Math.min(job[0], maxD));
            if (slot == 0) continue;
            parent[slot] = slot - 1;                               // slot used; point left
            count++;
            profit += job[1];
        }
        System.out.println(count + " " + profit);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'Sorting dominates; finds are almost constant.', gain: 'No slot is scanned twice.' },
    ],
    edgeCases: ['Deadlines larger than n: cap at n, since at most n jobs run.', 'Many jobs share a deadline: only that many slots exist.'],
    related: ['a2z-n-meetings', 'a2z-disjoint-set', '/t/greedy'],
  },
  {
    id: 'a2z-candy',
    gist: 'Children stand in a line with ratings. Each child gets at least one candy, and a child with a higher rating than a neighbour must get more candy than that neighbour. Find the fewest candies in total. Here the program reads n (up to 2·10⁴) and the ratings, and prints the total.',
    example: '1 0 2 → 5 (2 1 2). 1 2 2 → 4 (1 2 1).',
    intuition: 'The rule has two sides. Pass left to right: if a child beats the left neighbour, give one more than that neighbour, else 1. Pass right to left: if a child beats the right neighbour, it needs at least one more than that neighbour. Take the larger of the two requirements for each child.',
    pattern: { name: 'Two passes for two-sided constraints', signals: ['Each item compared with both neighbours', 'Minimum assignment'] },
    dryRun: {
      input: '1 0 2',
      steps: [
        { note: 'Left pass: 1 1 2.', state: '1 1 2' },
        { note: 'Right pass: 2 1 1.', state: '2 1 1' },
        { note: 'Max of each: 2 1 2, total 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Repeat until stable', idea: 'Fix violations one by one until none remain.', code: java`
boolean changed = true;
while (changed) { changed = false; for (int i = 0; i < n; i++) { /* raise c[i] if it beats a neighbour without more candy */ } }`, tc: 'O(n²)', sc: 'O(n)', why: 'A long slope can need n rounds.' },
      { level: 'better', name: 'Two arrays, two passes', idea: 'left[] and right[], answer is the sum of maxima.', code: java`
for (int i = 1; i < n; i++) left[i] = r[i] > r[i - 1] ? left[i - 1] + 1 : 1;
for (int i = n - 2; i >= 0; i--) right[i] = r[i] > r[i + 1] ? right[i + 1] + 1 : 1;`, tc: 'O(n)', sc: 'O(n)', why: 'Linear, with two arrays.' },
      { level: 'optimal', name: 'One array, right pass in place', idea: 'Fold the second pass into the first array.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        int[] c = new int[n];
        Arrays.fill(c, 1);
        for (int i = 1; i < n; i++) if (a[i] > a[i - 1]) c[i] = c[i - 1] + 1;
        long total = c[n - 1];
        for (int i = n - 2; i >= 0; i--) {
            if (a[i] > a[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);   // satisfy the right side too
            total += c[i];
        }
        System.out.println(total);
    }
}`), tc: 'O(n)', sc: 'O(n)', why: 'Two passes over one array.', gain: 'A slope-counting version also reaches O(1) extra space.' },
    ],
    edgeCases: ['Equal neighbours have no rule between them: 1 2 2 → 1 2 1.', 'Strictly decreasing: n, n − 1, …, 1.'],
    related: ['a2z-trapping-rain-water', '/t/greedy'],
  },
  {
    id: 'a2z-sjf-scheduling',
    gist: 'All processes arrive at time 0 with known run times. Run them one after another, shortest first, and report the average waiting time (time before each one starts), rounded down. Here the program reads n (up to 10⁵) and the run times, and prints the floor of the average.',
    example: '4 3 7 1 2 → 4 (order 1 2 3 4 7, waits 0 1 3 6 10, total 20, 20 / 5 = 4).',
    intuition: 'A job’s run time is added to the wait of every job after it. Running short jobs first means the big numbers are added to fewer waits. So sort ascending and accumulate.',
    pattern: { name: 'Shortest first minimises total waiting', signals: ['Order jobs to minimise the sum of waits'] },
    dryRun: {
      input: '4 3 7 1 2',
      steps: [
        { note: 'Sorted: 1 2 3 4 7.', state: '' },
        { note: 'Waits: 0, 1, 3, 6, 10. Total 20.', state: '20' },
        { note: '20 / 5 = 4.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try every order', idea: 'All n! orders.', code: java`
// permutations, compute total wait for each`, tc: 'O(n! · n)', sc: 'O(n)', why: 'Hopeless beyond tiny n.' },
      { level: 'optimal', name: 'Sort and accumulate', idea: 'Wait of job i = sum of the jobs before it.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_ARR, java`
        Arrays.sort(a);
        long time = 0, totalWait = 0;
        for (int burst : a) {
            totalWait += time;      // this job waited for everything before it
            time += burst;
        }
        System.out.println(totalWait / n);
    }
}`), tc: 'O(n log n)', sc: 'O(1) besides sorting', why: 'Sort plus one pass.', gain: 'Swapping any adjacent pair that is out of order lowers the total, so sorted is best.' },
    ],
    edgeCases: ['One job: 0.', 'Use long: totals reach about n² · max run time / 2.'],
    related: ['a2z-n-meetings', 'a2z-task-scheduler', '/t/greedy'],
  },
  {
    id: 'a2z-lru-page-faults',
    gist: 'A memory holds C pages. Pages are requested in order; a request for a page not in memory is a page fault, and if memory is full the least recently used page is thrown out first. Count the page faults. Here the program reads “n C” (n up to 10⁵), then the page numbers, and prints the count.',
    example: 'C = 4, pages 5 0 1 3 2 4 1 0 5 → 8.',
    intuition: 'Keep the pages in memory in order of their last use. A hit moves the page to the most recent end. A miss counts a fault, drops the least recent page if full, and adds the new page at the recent end. A linked hash set does both moves in O(1).',
    pattern: { name: 'LRU with an ordered hash set', signals: ['Evict the least recently used', 'Count hits and misses'] },
    dryRun: {
      input: 'C = 4, 5 0 1 3 2 4 1 0 5',
      steps: [
        { note: '5 0 1 3: four faults. Memory 5 0 1 3.', state: '4' },
        { note: '2: evict 5 → 0 1 3 2. 4: evict 0 → 1 3 2 4.', state: '6' },
        { note: '1 hit → 3 2 4 1. 0: evict 3. 5: evict 2.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'List with last-used times', idea: 'On a miss with full memory, scan for the oldest time.', code: java`
// memory as a list; each hit updates a time stamp; evict the smallest stamp by scanning`, tc: 'O(n · C)', sc: 'O(C)', why: 'A scan per eviction.' },
      { level: 'optimal', name: 'LinkedHashSet in use order', idea: 'Remove and re-add on a hit; evict the first element.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), cap = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        LinkedHashSet<Integer> mem = new LinkedHashSet<>();   // oldest use first
        int faults = 0;
        for (int i = 0; i < n; i++) {
            int page = Integer.parseInt(st.nextToken());
            if (mem.remove(page)) { mem.add(page); continue; }   // hit: now most recent
            faults++;
            if (mem.size() == cap) mem.remove(mem.iterator().next());   // drop least recent
            mem.add(page);
        }
        System.out.println(faults);
    }
}`), tc: 'O(n)', sc: 'O(C)', why: 'Every step is a constant number of hash and link operations.', gain: 'The same structure as the LRU cache problem.' },
    ],
    edgeCases: ['C larger than the distinct pages: faults = distinct pages.', 'Repeated page right away: a hit.'],
    related: ['a2z-lru-cache', '/t/greedy'],
  },
  {
    id: 'a2z-insert-interval',
    gist: 'You have intervals that are sorted by start and do not overlap. Insert one new interval and merge whatever now overlaps (touching ends count as overlapping). Here the program reads n (up to 10⁴), then n lines “start end”, then the new interval, and prints the resulting intervals one per line.',
    example: '[1,3] [6,9] + [2,5] → [1,5] [6,9]. [1,2] [3,5] [6,7] [8,10] [12,16] + [4,8] → [1,2] [3,10] [12,16].',
    intuition: 'The list splits into three parts: intervals that end before the new one starts (copy them), intervals that overlap it (absorb them by widening the new interval), and intervals that start after it ends (copy them). One left-to-right pass handles all three.',
    pattern: { name: 'Three-phase sweep over sorted intervals', signals: ['Sorted, non-overlapping input', 'Insert and merge one item'] },
    viz: 'intervals',
    dryRun: {
      input: '[1,2] [3,5] [6,7] [8,10] [12,16] + [4,8]',
      steps: [
        { note: '[1,2] ends before 4: copy.', state: '[1,2]' },
        { note: '[3,5], [6,7], [8,10] overlap: new becomes [3,10].', state: '[1,2] [3,10]' },
        { note: '[12,16] starts after 10: copy.', state: '[1,2] [3,10] [12,16]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Append and merge all', idea: 'Add the new interval, sort, then merge everything.', code: java`
list.add(newIv); list.sort(byStart); /* standard merge pass */`, tc: 'O(n log n)', sc: 'O(n)', why: 'Re-sorts input that is already sorted.' },
      { level: 'optimal', name: 'One pass, three phases', idea: 'Before, overlapping, after.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_PAIRS, java`
        StringTokenizer st = new StringTokenizer(br.readLine());
        int s = Integer.parseInt(st.nextToken()), e = Integer.parseInt(st.nextToken());
        StringBuilder out = new StringBuilder();
        int i = 0;
        while (i < n && iv[i][1] < s) { out.append(iv[i][0]).append(' ').append(iv[i][1]).append('\n'); i++; }
        while (i < n && iv[i][0] <= e) {             // overlaps the new interval
            s = Math.min(s, iv[i][0]);
            e = Math.max(e, iv[i][1]);
            i++;
        }
        out.append(s).append(' ').append(e).append('\n');
        while (i < n) { out.append(iv[i][0]).append(' ').append(iv[i][1]).append('\n'); i++; }
        System.out.print(out);
    }
}`), tc: 'O(n)', sc: 'O(n) for the output', why: 'Each interval is looked at once.', gain: 'Uses the sorted order instead of sorting again.' },
    ],
    edgeCases: ['Empty list: just the new interval.', 'New interval before everything or after everything.', 'Touching, like [1,2] and [2,3]: merged here.'],
    related: ['a2z-merge-intervals', 'a2z-non-overlapping-intervals', '/t/greedy'],
  },
  {
    id: 'a2z-non-overlapping-intervals',
    gist: 'Find the fewest intervals to remove so the rest do not overlap. Intervals that only touch, like [1,2] and [2,3], do not overlap. Here the program reads n (up to 10⁵), then n lines “start end”, and prints the count.',
    example: '[1,2] [2,3] [3,4] [1,3] → 1. [1,2] [1,2] [1,2] → 2. [1,2] [2,3] → 0.',
    intuition: 'Removing the fewest is the same as keeping the most, which is the meeting room problem: sort by end and keep every interval that starts at or after the last kept end. Everything else is removed.',
    pattern: { name: 'Keep the earliest ends', signals: ['Fewest removals to make intervals disjoint'] },
    viz: 'activity',
    dryRun: {
      input: '[1,2] [2,3] [3,4] [1,3]',
      steps: [
        { note: 'By end: [1,2] [2,3] [1,3] [3,4].', state: '' },
        { note: 'Keep [1,2], [2,3]. [1,3] starts at 1 < 3: remove.', state: 'removed 1' },
        { note: 'Keep [3,4].', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Try all subsets', idea: 'Largest disjoint subset by brute force.', code: java`
// 2^n subsets`, tc: 'O(2ⁿ · n)', sc: 'O(n)', why: 'Exponential.' },
      { level: 'better', name: 'DP on intervals sorted by start', idea: 'dp[i] = most kept ending with i.', code: java`
for (int i = 0; i < n; i++) for (int j = 0; j < i; j++) if (iv[j][1] <= iv[i][0]) dp[i] = Math.max(dp[i], dp[j] + 1);`, tc: 'O(n²)', sc: 'O(n)', why: 'Quadratic.' },
      { level: 'optimal', name: 'Sort by end, count conflicts', idea: 'Keep greedily; removals = n − kept.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_PAIRS, java`
        Arrays.sort(iv, (x, y) -> Integer.compare(x[1], y[1]));
        int kept = 0;
        long lastEnd = Long.MIN_VALUE;
        for (int[] in : iv) {
            if (in[0] >= lastEnd) { kept++; lastEnd = in[1]; }   // touching is fine
        }
        System.out.println(n - kept);
    }
}`), tc: 'O(n log n)', sc: 'O(1) besides sorting', why: 'Sort plus one pass.', gain: 'Same exchange argument as activity selection.' },
    ],
    edgeCases: ['Touching intervals stay; compare with ≥.', 'Duplicates: keep one of them.'],
    related: ['a2z-n-meetings', 'a2z-insert-interval', 'a2z-merge-intervals', '/t/greedy'],
  },
];
