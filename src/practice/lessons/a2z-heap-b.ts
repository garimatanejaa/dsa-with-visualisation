import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const READ_NK = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());`;

export const A2Z_HEAP_B: Lesson[] = [
  {
    id: 'a2z-task-scheduler',
    gist: 'A CPU runs tasks named by capital letters, one per time slot. Two runs of the same letter must have at least n slots between them, and a slot may be left idle. Find the fewest slots needed to run all tasks. Here the program reads the task letters as one string (up to 10⁴) on the first line and n on the second, and prints the count.',
    example: 'AAABBB with n = 2 → 8 (A B idle A B idle A B). AAABBB with n = 0 → 6. AAAAAABCDEFG with n = 2 → 16.',
    intuition: 'The most frequent letter decides the shape. If it appears maxF times, it forms maxF − 1 full frames of n + 1 slots, plus a last frame holding every letter that also appears maxF times. Other letters fill the gaps inside the frames. If there are more tasks than gaps, no idle slot is needed at all and the answer is simply the number of tasks.',
    pattern: { name: 'Frames around the most frequent item', signals: ['Cooldown between equal items', 'Minimise total time'] },
    dryRun: {
      input: 'AAABBB, n = 2',
      steps: [
        { note: 'maxF = 3 (A and B both), countMax = 2.', state: '' },
        { note: 'Frames: (3 − 1) · (2 + 1) + 2 = 8.', state: '' },
        { note: 'Tasks = 6 < 8, so the answer is 8.', state: '8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate slot by slot', idea: 'Each slot, run the most remaining task that is off cooldown.', code: java`
// each slot: scan 26 letters, pick the largest count whose cooldown has passed`, tc: 'O(answer · 26)', sc: 'O(26)', why: 'Simple, but walks every idle slot.' },
      { level: 'better', name: 'Max heap plus cooldown queue', idea: 'Pop the most remaining task, park it in a queue until its cooldown ends.', code: java`
PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder()); // remaining counts
Deque<int[]> wait = new ArrayDeque<>();                                       // {count, readyTime}
for (int time = 0; !pq.isEmpty() || !wait.isEmpty(); time++) {
    if (!pq.isEmpty()) { int c = pq.poll() - 1; if (c > 0) wait.add(new int[]{c, time + n}); }
    if (!wait.isEmpty() && wait.peek()[1] == time) pq.offer(wait.poll()[0]);
}`, tc: 'O(answer · log 26)', sc: 'O(26)', why: 'Models the process directly; good when you also need the order.' },
      { level: 'optimal', name: 'Counting formula', idea: 'max(tasks, (maxF − 1)(n + 1) + countMax).', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String tasks = br.readLine().trim();
        int n = Integer.parseInt(br.readLine().trim());
        int[] freq = new int[26];
        for (char c : tasks.toCharArray()) freq[c - 'A']++;
        int maxF = 0, countMax = 0;
        for (int f : freq) {
            if (f > maxF) { maxF = f; countMax = 1; }
            else if (f == maxF) countMax++;
        }
        long frames = (long) (maxF - 1) * (n + 1) + countMax;     // idle-filled layout
        System.out.println(Math.max(tasks.length(), frames));
    }
}`), tc: 'O(len)', sc: 'O(26)', why: 'One count pass and a formula.', gain: 'No simulation at all.' },
    ],
    edgeCases: ['n = 0: just the number of tasks.', 'Many distinct letters: the task count wins.', 'Several letters tied for maxF all go in the last frame.'],
    related: ['a2z-top-k-frequent', 'a2z-hand-of-straights', '/t/heaps'],
  },
  {
    id: 'a2z-hand-of-straights',
    gist: 'Decide whether a hand of cards can be split into groups of exactly groupSize cards, each group being consecutive values (like 3 4 5). Here the program reads “n groupSize” (n up to 10⁴) and the card values (0 to 10⁹) and prints YES or NO.',
    example: '1 2 3 6 2 3 4 7 8 with groupSize 3 → YES (123, 234, 678). 1 2 3 4 5 with groupSize 4 → NO.',
    intuition: 'The smallest card left must start a group, because nothing smaller exists to put before it. So repeatedly take the smallest value, and use one card each of value, value + 1, …, value + groupSize − 1. If any of them is missing, the answer is NO.',
    pattern: { name: 'Greedy from the smallest', signals: ['Split into consecutive runs', 'Smallest item has only one choice'] },
    dryRun: {
      input: '1 2 2 3 3 4, groupSize 3',
      steps: [
        { note: 'Smallest 1: take 1, 2, 3. Left 2 3 4.', state: '' },
        { note: 'Smallest 2: take 2, 3, 4. Nothing left.', state: 'YES' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sorted list, remove one by one', idea: 'Find the smallest, then search and remove each next value.', code: java`
List<Integer> cards = sorted list;
while (!cards.isEmpty()) { int v = cards.remove(0); for (int d = 1; d < size; d++) if (!cards.remove((Integer) (v + d))) return false; }`, tc: 'O(n²)', sc: 'O(n)', why: 'Each removal is linear.' },
      { level: 'better', name: 'Min heap plus count map', idea: 'Peek the smallest with remaining count, use a run from it.', code: java`
// counts in a HashMap, values in a min heap; pop values whose count is 0`, tc: 'O(n log n)', sc: 'O(n)', why: 'Logarithmic per card.' },
      { level: 'optimal', name: 'Sort, then sweep with counts', idea: 'Walk distinct values in order; each still-unused card starts runs.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK.replace(/k = Integer/g, 'g = Integer').replace('int n = Integer.parseInt(st.nextToken()), k', 'int n = Integer.parseInt(st.nextToken()), g'), java`
        if (n % g != 0) { System.out.println("NO"); return; }
        TreeMap<Integer, Integer> count = new TreeMap<>();
        for (int x : a) count.merge(x, 1, Integer::sum);
        for (int start : count.keySet()) {
            int need = count.get(start);                 // runs that must start here
            if (need == 0) continue;
            for (int v = start; v < start + g; v++) {
                Integer have = count.get(v);
                if (have == null || have < need) { System.out.println("NO"); return; }
                count.put(v, have - need);
            }
        }
        System.out.println("YES");
    }
}`), tc: 'O(n log n + d · groupSize) with d distinct values', sc: 'O(n)', why: 'All runs starting at one value are handled together.', gain: 'Uses counts in bulk instead of one card at a time.' },
    ],
    edgeCases: ['n not divisible by groupSize: NO at once.', 'groupSize 1: always YES.', 'Updating values while iterating keys is fine: no keys are added or removed.'],
    related: ['a2z-task-scheduler', 'a2z-top-k-frequent', '/t/greedy'],
  },
  {
    id: 'a2z-design-twitter',
    gist: 'Design a tiny Twitter. Users post tweets, follow and unfollow each other, and ask for a news feed: the 10 most recent tweet ids from themselves and the people they follow, newest first. Here the program reads q operations: “post user tweetId”, “follow a b”, “unfollow a b” and “feed user”. For each feed it prints the ids on one line, or - if the feed is empty.',
    example: 'post 1 5, feed 1 → 5. follow 1 2, post 2 6, feed 1 → 6 5. unfollow 1 2, feed 1 → 5.',
    intuition: 'Give each tweet a global time stamp. Each user keeps their own tweets newest first. A feed is a merge of a few sorted lists, and you only need the first 10 items: put the newest tweet of each relevant user in a max heap, pop one, push that user’s next tweet, ten times at most.',
    pattern: { name: 'K-way merge, stop after ten', signals: ['Newest items from many sorted sources', 'Only the top few are needed'] },
    viz: 'heap',
    dryRun: {
      input: 'post 1 5, follow 1 2, post 2 6, feed 1',
      steps: [
        { note: 'Times: tweet 5 at 0 by user 1, tweet 6 at 1 by user 2.', state: '' },
        { note: 'Feed of 1: heads are 5 (time 0) and 6 (time 1). Pop 6, then 5.', state: '6 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Gather and sort', idea: 'Collect every tweet of the user and followees, sort by time.', code: java`
List<int[]> all = new ArrayList<>(); /* add every relevant tweet */ all.sort((x, y) -> y[0] - x[0]);`, tc: 'feed O(T log T) for T relevant tweets', sc: 'O(T)', why: 'Sorts everything to keep ten.' },
      { level: 'optimal', name: 'Per-user lists plus a heap merge', idea: 'Heap of (time, user, position); pop at most 10.', code: prog(HEAD, java`
    static Map<Integer, List<int[]>> tweets = new HashMap<>();   // user -> {time, id}, oldest first
    static Map<Integer, Set<Integer>> follows = new HashMap<>();
    static int clock = 0;

    static String feed(int user) {
        Set<Integer> who = new HashSet<>(follows.getOrDefault(user, Set.of()));
        who.add(user);
        // entries: {time, user, index into that user's list}
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(y[0], x[0]));
        for (int u : who) {
            List<int[]> list = tweets.get(u);
            if (list != null && !list.isEmpty()) pq.offer(new int[] { list.get(list.size() - 1)[0], u, list.size() - 1 });
        }
        StringBuilder sb = new StringBuilder();
        for (int taken = 0; taken < 10 && !pq.isEmpty(); taken++) {
            int[] top = pq.poll();
            List<int[]> list = tweets.get(top[1]);
            sb.append(taken > 0 ? " " : "").append(list.get(top[2])[1]);
            if (top[2] > 0) pq.offer(new int[] { list.get(top[2] - 1)[0], top[1], top[2] - 1 });   // that user's next newest
        }
        return sb.length() == 0 ? "-" : sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            int a = Integer.parseInt(st.nextToken());
            switch (op) {
                case "post" -> tweets.computeIfAbsent(a, x -> new ArrayList<>()).add(new int[] { clock++, Integer.parseInt(st.nextToken()) });
                case "follow" -> { int b = Integer.parseInt(st.nextToken()); if (a != b) follows.computeIfAbsent(a, x -> new HashSet<>()).add(b); }
                case "unfollow" -> { int b = Integer.parseInt(st.nextToken()); Set<Integer> s = follows.get(a); if (s != null) s.remove(b); }
                default -> out.append(feed(a)).append('\n');
            }
        }
        System.out.print(out);
    }
}`), tc: 'post, follow, unfollow O(1); feed O(f + 10 log f) for f followees', sc: 'O(users + tweets + follows)', why: 'Only the heads of each list enter the heap.', gain: 'Feed cost no longer depends on how many tweets exist.' },
    ],
    edgeCases: ['Following yourself is ignored; your own tweets are always in your feed.', 'Unfollowing someone you do not follow does nothing.', 'Empty feed: - here.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-lru-cache', '/t/heaps'],
  },
  {
    id: 'a2z-connect-ropes',
    gist: 'Join n ropes into one. Joining two ropes costs the sum of their lengths, and the result is a new rope of that length. Find the smallest total cost. Here the program reads n (up to 10⁵) and the lengths (1 to 10⁴) and prints the cost.',
    example: '4 3 2 6 → 29 (2 + 3 = 5, 4 + 5 = 9, 6 + 9 = 15; 5 + 9 + 15 = 29).',
    intuition: 'A rope’s length is paid again in every join it is part of, so short ropes should be joined early and long ropes late. Always joining the two shortest ropes does exactly that, the same idea as building a Huffman code. A min heap gives the two shortest each time.',
    pattern: { name: 'Greedy merge of the two smallest', signals: ['Repeated merging with cost = sum', 'Huffman-style'] },
    viz: 'heap',
    dryRun: {
      input: '4 3 2 6',
      steps: [
        { note: 'Join 2 and 3: cost 5. Heap 4 5 6.', state: '5' },
        { note: 'Join 4 and 5: cost 9. Heap 6 9.', state: '14' },
        { note: 'Join 6 and 9: cost 15.', state: '29' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Re-sort after every join', idea: 'Sort, join the first two, insert, sort again.', code: java`
while (list.size() > 1) { Collections.sort(list); int s = list.remove(0) + list.remove(0); cost += s; list.add(s); }`, tc: 'O(n² log n)', sc: 'O(n)', why: 'Sorting n times.' },
      { level: 'optimal', name: 'Min heap', idea: 'Pop two, push their sum, add it to the cost.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        PriorityQueue<Long> pq = new PriorityQueue<>();
        for (int i = 0; i < n; i++) pq.offer(Long.parseLong(st.nextToken()));
        long cost = 0;
        while (pq.size() > 1) {
            long joined = pq.poll() + pq.poll();        // the two shortest
            cost += joined;
            pq.offer(joined);
        }
        System.out.println(cost);
    }
}`), tc: 'O(n log n)', sc: 'O(n)', why: 'n − 1 joins, each O(log n).', gain: 'The exchange argument proves the two shortest are always safe to join first.' },
    ],
    edgeCases: ['One rope: cost 0.', 'Use long: totals reach about 10⁵ · 10⁴ · log n.'],
    related: ['a2z-merge-k-sorted-lists', '/t/greedy'],
  },
  {
    id: 'a2z-kth-largest-stream',
    gist: 'Numbers arrive one at a time. After each new number, report the k-th largest of everything seen so far. Here the program reads “k n”, then the n starting numbers on one line (the line is empty when n = 0), then q and the q new numbers on one line. It prints the k-th largest after each new number, one per line. There are always at least k numbers when it asks.',
    example: 'k = 3, start 4 5 8 2, add 3 → 4, 5 → 5, 10 → 5, 9 → 8, 4 → 8.',
    intuition: 'Only the k largest values matter, and of those only the smallest. Keep a min heap of size k: its top is the k-th largest. A new value smaller than the top cannot change the answer; a larger one replaces the top.',
    pattern: { name: 'Size-k min heap on a stream', signals: ['Running k-th largest', 'Values keep arriving'] },
    viz: 'heap',
    dryRun: {
      input: 'k = 3, 4 5 8 2, add 3, 5, 10',
      steps: [
        { note: 'Keep 4 5 8 (2 dropped). Add 3: smaller than 4, top 4.', state: '4' },
        { note: 'Add 5: replace 4 → 5 5 8, top 5.', state: '5' },
        { note: 'Add 10: replace 5 → 5 8 10, top 5.', state: '5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort on every add', idea: 'Insert, sort, read position size − k.', code: java`
list.add(x); Collections.sort(list); return list.get(list.size() - k);`, tc: 'O(n log n) per add', sc: 'O(n)', why: 'Re-sorts everything each time.' },
      { level: 'better', name: 'Sorted insert', idea: 'Binary search the spot, insert there.', code: java`
int i = Collections.binarySearch(list, x); list.add(i < 0 ? -i - 1 : i, x); return list.get(list.size() - k);`, tc: 'O(n) per add (shifting)', sc: 'O(n)', why: 'Shifting elements is linear.' },
      { level: 'optimal', name: 'Min heap of size k', idea: 'Top is the answer; trim to k after each add.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int k = Integer.parseInt(st.nextToken()), n = Integer.parseInt(st.nextToken());
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        String line = br.readLine();
        st = new StringTokenizer(line == null ? "" : line);
        for (int i = 0; i < n; i++) {
            pq.offer(Integer.parseInt(st.nextToken()));
            if (pq.size() > k) pq.poll();
        }
        int q = Integer.parseInt(br.readLine().trim());
        st = new StringTokenizer(br.readLine());
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            pq.offer(Integer.parseInt(st.nextToken()));
            if (pq.size() > k) pq.poll();              // drop the smallest of k + 1
            out.append(pq.peek()).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(log k) per add', sc: 'O(k)', why: 'The heap never holds more than k + 1 values.', gain: 'Cost depends on k, not on how many values have arrived.' },
    ],
    edgeCases: ['Fewer than k starting values: the heap fills up as values arrive.', 'Duplicates count separately.'],
    related: ['a2z-kth-largest-array', 'a2z-median-data-stream', '/t/heaps'],
  },
  {
    id: 'a2z-max-sum-combination',
    gist: 'Given two arrays a and b of size n, list the k largest sums a[i] + b[j] over all pairs (i, j), largest first (equal sums from different pairs are listed separately). Here the program reads “n k” (n up to 10⁵, k ≤ n), then a, then b, and prints the k sums on one line.',
    example: 'a = 3 2, b = 1 4, k = 2 → 7 6. a = 1 4 2 3, b = 2 5 1 6, k = 4 → 10 9 9 8.',
    intuition: 'Sort both arrays in descending order. The biggest sum is a[0] + b[0]. Every other sum a[i] + b[j] is reached from a[i − 1] + b[j] or a[i] + b[j − 1], which are at least as big. So grow outward like Dijkstra: a max heap starts with (0, 0); each pop (i, j) is the next largest sum, and it pushes (i + 1, j) and (i, j + 1) if not seen before.',
    pattern: { name: 'Best-first search over a sorted grid', signals: ['Top k of pairwise sums', 'Both inputs can be sorted'] },
    viz: 'heap',
    dryRun: {
      input: 'a = 4 3 2 1, b = 6 5 2 1 (sorted), k = 4',
      steps: [
        { note: 'Pop (0, 0) = 10. Push (1, 0) = 9 and (0, 1) = 9.', state: '10' },
        { note: 'Pop 9 (1, 0): push (2, 0) = 8, (1, 1) = 8. Pop 9 (0, 1): push (0, 2) = 6.', state: '10 9 9' },
        { note: 'Pop 8.', state: '10 9 9 8' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'All n² sums', idea: 'Compute every sum, sort descending, take k.', code: java`
long[] all = new long[n * n]; /* fill */ Arrays.sort(all); // read the last k backwards`, tc: 'O(n² log n)', sc: 'O(n²)', why: 'Far too many pairs for n = 10⁵.' },
      { level: 'optimal', name: 'Max heap from the top corner', idea: 'Expand (i + 1, j) and (i, j + 1); a visited set avoids repeats.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        Integer[] a = new Integer[n], b = new Integer[n];
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) b[i] = Integer.parseInt(st.nextToken());
        Arrays.sort(a, Collections.reverseOrder());
        Arrays.sort(b, Collections.reverseOrder());
        PriorityQueue<long[]> pq = new PriorityQueue<>((x, y) -> Long.compare(y[0], x[0]));   // {sum, i, j}
        Set<Long> seen = new HashSet<>();
        pq.offer(new long[] { (long) a[0] + b[0], 0, 0 });
        seen.add(0L);
        StringBuilder sb = new StringBuilder();
        for (int t = 0; t < k; t++) {
            long[] top = pq.poll();
            sb.append(t > 0 ? " " : "").append(top[0]);
            int i = (int) top[1], j = (int) top[2];
            if (i + 1 < n && seen.add((long) (i + 1) * n + j)) pq.offer(new long[] { (long) a[i + 1] + b[j], i + 1, j });
            if (j + 1 < n && seen.add((long) i * n + j + 1)) pq.offer(new long[] { (long) a[i] + b[j + 1], i, j + 1 });
        }
        System.out.println(sb);
    }
}`), tc: 'O(n log n + k log k)', sc: 'O(k)', why: 'Each pop adds at most two cells, so the heap stays O(k).', gain: 'Never touches more than about 2k of the n² pairs.' },
    ],
    edgeCases: ['Pairs, not values, are unique: equal sums from different (i, j) all count.', 'Encode (i, j) as i·n + j in a long to avoid overflow.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-kth-largest-array', '/t/heaps'],
  },
  {
    id: 'a2z-median-data-stream',
    gist: 'Numbers arrive one at a time. After each one, report the median of all numbers so far (the middle value, or the average of the two middle values when the count is even). Here the program reads q (up to 10⁵) and the q numbers (|x| ≤ 10⁵) on one line, and prints each median as a decimal such as 2.0 or 2.5.',
    example: '1 2 3 → 1.0, 1.5, 2.0. 5 15 1 3 → 5.0, 10.0, 5.0, 4.0.',
    intuition: 'Split the numbers into a lower half and an upper half. Keep the lower half in a max heap and the upper half in a min heap, with the lower half equal in size or one bigger. Then the median is the top of the lower heap, or the average of both tops. Each insert: push into the lower heap, move its top to the upper heap, and move back if the upper heap became bigger.',
    pattern: { name: 'Two heaps around the middle', signals: ['Running median', 'Order statistics on a stream'] },
    viz: 'heap',
    dryRun: {
      input: '5 15 1 3',
      steps: [
        { note: '5: low {5}. Median 5.0.', state: '5.0' },
        { note: '15: low {5}, high {15}. Median (5 + 15) / 2 = 10.0.', state: '10.0' },
        { note: '1: low {5, 1}, high {15}. Median 5.0. 3: low {3, 1}, high {5, 15}. Median 4.0.', state: '4.0' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort every time', idea: 'Add, sort, read the middle.', code: java`
list.add(x); Collections.sort(list);`, tc: 'O(n log n) per insert', sc: 'O(n)', why: 'Re-sorts on every step.' },
      { level: 'better', name: 'Sorted insert', idea: 'Binary search the spot and insert.', code: java`
int i = Collections.binarySearch(list, x); list.add(i < 0 ? -i - 1 : i, x);`, tc: 'O(n) per insert', sc: 'O(n)', why: 'Shifting is linear.' },
      { level: 'optimal', name: 'Max heap low, min heap high', idea: 'Balance sizes so the middle sits at the tops.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
        PriorityQueue<Integer> high = new PriorityQueue<>();
        StringBuilder out = new StringBuilder();
        while (q-- > 0) {
            int x = Integer.parseInt(st.nextToken());
            low.offer(x);
            high.offer(low.poll());                          // largest of the low half moves up
            if (high.size() > low.size()) low.offer(high.poll());
            double median = low.size() > high.size() ? low.peek() : ((long) low.peek() + high.peek()) / 2.0;
            out.append(median).append('\n');
        }
        System.out.print(out);
    }
}`), tc: 'O(log n) per insert, O(1) per median', sc: 'O(n)', why: 'Each insert does a constant number of heap operations.', gain: 'The two tops are exactly the middle of the sorted order.' },
    ],
    edgeCases: ['Even count: average of both tops; use long or double to avoid overflow.', 'Negative numbers: works the same.', 'Many numbers in a small range: a counting array can also work.'],
    related: ['a2z-kth-largest-stream', 'a2z-median-two-sorted', '/t/heaps'],
  },
  {
    id: 'a2z-top-k-frequent',
    viz: 'hash-count',
    gist: 'Return the k values that appear most often. To make the answer unique, this program orders them by frequency, highest first, and breaks ties by the smaller value first. It reads “n k” (n up to 10⁵, k at most the number of distinct values) and the values, and prints the k values on one line.',
    example: '1 1 1 2 2 3 with k = 2 → 1 2. 4 4 5 5 6 with k = 2 → 4 5.',
    intuition: 'Count each value. A frequency is at most n, so make buckets 1..n and drop each value in the bucket of its count. Then walk the buckets from the highest count down, taking values (smallest first within a bucket) until you have k.',
    pattern: { name: 'Count, then bucket by frequency', signals: ['Top k by frequency', 'Frequencies are bounded by n'] },
    dryRun: {
      input: '1 1 1 2 2 3, k = 2',
      steps: [
        { note: 'Counts: 1 → 3, 2 → 2, 3 → 1.', state: '' },
        { note: 'Buckets: [3] = {1}, [2] = {2}, [1] = {3}.', state: '' },
        { note: 'Walk down: take 1, then 2.', state: '1 2' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Sort distinct values by count', idea: 'Count, sort all distinct values, take k.', code: java`
List<Integer> vals = new ArrayList<>(count.keySet());
vals.sort((x, y) -> count.get(y) != count.get(x) ? count.get(y) - count.get(x) : x - y);`, tc: 'O(n + d log d)', sc: 'O(n)', why: 'Sorts every distinct value.' },
      { level: 'better', name: 'Heap of size k', idea: 'Keep the k best by (count, then value) in a min heap.', code: java`
PriorityQueue<Integer> pq = new PriorityQueue<>((x, y) -> count.get(x) != count.get(y) ? count.get(x) - count.get(y) : y - x);
for (int v : count.keySet()) { pq.offer(v); if (pq.size() > k) pq.poll(); }`, tc: 'O(n + d log k)', sc: 'O(n)', why: 'Good when k is small.' },
      { level: 'optimal', name: 'Frequency buckets', idea: 'Bucket i holds values seen i times; scan from n down.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {`, READ_NK, java`
        HashMap<Integer, Integer> count = new HashMap<>();
        for (int x : a) count.merge(x, 1, Integer::sum);
        List<List<Integer>> bucket = new ArrayList<>();
        for (int i = 0; i <= n; i++) bucket.add(new ArrayList<>());
        for (var e : count.entrySet()) bucket.get(e.getValue()).add(e.getKey());
        StringBuilder sb = new StringBuilder();
        int taken = 0;
        for (int f = n; f >= 1 && taken < k; f--) {
            List<Integer> vals = bucket.get(f);
            Collections.sort(vals);                          // tie-break: smaller value first
            for (int v : vals) {
                if (taken == k) break;
                sb.append(taken++ > 0 ? " " : "").append(v);
            }
        }
        System.out.println(sb);
    }
}`), tc: 'O(n) plus sorting ties inside buckets', sc: 'O(n)', why: 'Counts are bounded by n, so no comparison sort over frequencies.', gain: 'Linear when ties are few.' },
    ],
    edgeCases: ['k equals the number of distinct values: all of them.', 'Ties need a rule to make the answer unique; LeetCode accepts any order.'],
    related: ['a2z-task-scheduler', 'a2z-kth-largest-array', '/t/heaps'],
  },
];
