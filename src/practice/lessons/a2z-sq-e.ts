import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const CACHE_IO = 'Here the program reads the capacity, then q (up to 2·10⁵) and q lines “put key value” or “get key” (keys and values 0 to 10⁹), and prints the result of each get (−1 if the key is absent) on its own line.';

const CACHE_MAIN = (cls: string) => java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int cap = Integer.parseInt(br.readLine().trim());
        int q = Integer.parseInt(br.readLine().trim());
        ${cls} cache = new ${cls}(cap);
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < q; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            int key = Integer.parseInt(st.nextToken());
            if (op.equals("get")) out.append(cache.get(key)).append('\n');
            else cache.put(key, Integer.parseInt(st.nextToken()));
        }
        System.out.print(out);
    }
}`;

export const A2Z_SQ_E: Lesson[] = [
  {
    id: 'a2z-sliding-window-maximum',
    gist: 'Report the largest value in every window of k consecutive values. Here the program reads n and k (1 ≤ k ≤ n ≤ 2·10⁵) and the values, and prints the n − k + 1 maxima on one line.',
    example: '1 3 −1 −3 5 3 6 7 with k = 3 → 3 3 5 5 6 7.',
    intuition: 'A value can be dropped for good as soon as a larger value arrives after it: it leaves the window earlier and is smaller, so it will never be the maximum. Keep the indexes that are still useful in a deque with values falling from front to back. The front is the current maximum; remove it once it slides out of the window.',
    pattern: { name: 'Monotonic deque', signals: ['Max or min of every window', 'Elements that can never win are discarded'] },
    viz: 'window',
    dryRun: {
      input: '1 3 −1 −3 5, k = 3',
      steps: [
        { note: '1, then 3 removes 1. −1 joins. Window 0..2: max 3.', state: 'deque [3 −1]' },
        { note: '−3 joins. Window 1..3: front 3 still inside, max 3.', state: '[3 −1 −3]' },
        { note: '5 removes everything smaller. Window 2..4: max 5.', state: '[5]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan each window', idea: 'Loop over the k values of every window.', code: java`
for (int i = 0; i + k <= n; i++) {
    int m = Integer.MIN_VALUE;
    for (int j = i; j < i + k; j++) m = Math.max(m, a[j]);
}`, tc: 'O(n · k)', sc: 'O(1)', why: 'Repeats work as the window slides.' },
      { level: 'better', name: 'Max-heap with lazy removal', idea: 'Heap of (value, index); pop the top while its index has left the window.', code: java`
PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> y[0] - x[0]);
// add each value; before reading the top, discard entries with index <= i - k`, tc: 'O(n log n)', sc: 'O(n)', why: 'Good, but the log factor is avoidable.' },
      { level: 'optimal', name: 'Monotonic deque of indexes', idea: 'Back: drop smaller values. Front: drop indexes outside the window.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), k = Integer.parseInt(st.nextToken());
        st = new StringTokenizer(br.readLine());
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        int[] dq = new int[n];
        int head = 0, tail = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (head < tail && dq[head] <= i - k) head++;             // slid out of the window
            while (head < tail && a[dq[tail - 1]] <= a[i]) tail--;   // can never be the max again
            dq[tail++] = i;
            if (i >= k - 1) out.append(i >= k ? " " : "").append(a[dq[head]]);
        }
        System.out.println(out);
    }
}`), tc: 'O(n)', sc: 'O(k)', why: 'Each index enters and leaves the deque once.', gain: 'Drops the log factor.' },
    ],
    edgeCases: ['k = 1: the array itself.', 'k = n: one value.', 'Equal values: dropping the older one is safe.'],
    related: ['a2z-next-greater-element', 'a2z-max-consecutive-ones-iii', '/t/sliding-window'],
  },
  {
    id: 'a2z-celebrity',
    gist: 'At a party of n people, a celebrity is someone everyone else knows and who knows nobody. Given who knows whom, find the celebrity or report −1. Here the program reads n (up to 2000) and an n × n grid of 0/1 where row i, column j is 1 if person i knows person j (the diagonal is 0), and prints the celebrity’s index (0-based) or −1.',
    example: 'rows 0 1 0 / 0 0 0 / 0 1 0 → 1.',
    intuition: 'One question, “does a know b?”, always rules someone out: if yes, a is not the celebrity; if no, b is not. Keep two pointers at the ends and let each question discard one of them; after n − 1 questions one candidate is left. Then check that candidate fully, since there may be no celebrity at all.',
    pattern: { name: 'Elimination with two pointers', signals: ['Find the one item that beats all others', 'Each comparison rules one out'] },
    dryRun: {
      input: '0 1 0 / 0 0 0 / 0 1 0',
      steps: [
        { note: 'top 0, bottom 2. Does 0 know 2? No → 2 is out.', state: '0 .. 1' },
        { note: 'Does 0 know 1? Yes → 0 is out. Candidate 1.', state: 'candidate 1' },
        { note: 'Row 1 is all 0 and column 1 is all 1 elsewhere.', state: '1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Count in-degree and out-degree', idea: 'Celebrity has in-degree n − 1 and out-degree 0.', code: java`
int[] in = new int[n], out = new int[n];
for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) if (m[i][j] == 1) { out[i]++; in[j]++; }
// answer: i with in[i] == n - 1 and out[i] == 0`, tc: 'O(n²)', sc: 'O(n)', why: 'Asks every question.' },
      { level: 'optimal', name: 'Two-pointer elimination, then verify', idea: 'n − 1 questions find the only possible candidate; 2n more confirm it.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = next(in);
        byte[][] m = new byte[n][n];
        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) m[i][j] = (byte) next(in);
        int top = 0, bottom = n - 1;
        while (top < bottom) {
            if (m[top][bottom] == 1) top++;     // top knows someone: not the celebrity
            else bottom--;          // top does not know bottom: bottom is not the celebrity
        }
        int c = top;
        boolean ok = true;
        for (int i = 0; i < n && ok; i++)
            if (i != c && (m[c][i] == 1 || m[i][c] == 0)) ok = false;
        System.out.println(ok ? c : -1);
    }

    static int next(DataInputStream in) throws IOException {
        int r = 0, b = in.read();
        while (b < '0') b = in.read();
        while (b >= '0') { r = r * 10 + (b - '0'); b = in.read(); }
        return r;
    }
}`), tc: 'O(n) questions (reading the grid is O(n²))', sc: 'O(1) besides the grid', why: 'Each question removes one person.', gain: 'Matters when “does a know b?” is an expensive call, as in the interview version.' },
    ],
    edgeCases: ['n = 1: that person is the celebrity.', 'Always verify: elimination only finds the one person who could be it.'],
    related: ['a2z-next-greater-element', '/t/two-pointers'],
  },
  {
    id: 'a2z-rotting-oranges',
    gist: 'In a grid, 0 is empty, 1 a fresh orange and 2 a rotten one. Every minute, each rotten orange rots its fresh neighbours up, down, left and right. Find the minutes until no fresh orange is left, or −1 if some never rot. Here the program reads r and c (up to 500), then the grid rows with values separated by spaces, and prints the answer.',
    example: '2 1 1 / 1 1 0 / 0 1 1 → 4. 2 1 1 / 0 1 1 / 1 0 1 → −1.',
    intuition: 'Rot spreads from all rotten oranges at once, one step per minute, which is exactly breadth-first search started from every rotten orange together. Process the queue level by level; each level is one minute. Count fresh oranges so you know at the end whether any were unreachable.',
    pattern: { name: 'Multi-source BFS', signals: ['Spreads from many starting cells at once', 'Minimum time to reach everything'] },
    viz: 'traversal',
    dryRun: {
      input: '2 1 1 / 1 1 0 / 0 1 1',
      steps: [
        { note: 'Minute 1: (0,1), (1,0) rot.', state: 'fresh 4' },
        { note: 'Minute 2: (0,2), (1,1). Minute 3: (2,1).', state: 'fresh 1' },
        { note: 'Minute 4: (2,2). Fresh 0.', state: '4' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Simulate minute by minute', idea: 'Each minute scan the whole grid and rot neighbours of rotten oranges (using a copy).', code: java`
while (changed) {
    // copy the grid, rot every fresh cell next to a rotten one, minutes++
}`, tc: 'O((r · c)²) in the worst case', sc: 'O(r · c)', why: 'Rescans the whole grid for each minute.' },
      { level: 'optimal', name: 'BFS from all rotten oranges at once', idea: 'Queue starts with every 2; each level is a minute.', code: prog(HEAD, java`
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int r = Integer.parseInt(st.nextToken()), c = Integer.parseInt(st.nextToken());
        int[][] g = new int[r][c];
        int[] q = new int[r * c];
        int head = 0, tail = 0, fresh = 0;
        for (int i = 0; i < r; i++) {
            st = new StringTokenizer(br.readLine());
            for (int j = 0; j < c; j++) {
                g[i][j] = Integer.parseInt(st.nextToken());
                if (g[i][j] == 2) q[tail++] = i * c + j;
                else if (g[i][j] == 1) fresh++;
            }
        }
        int[] dr = { 1, -1, 0, 0 }, dc = { 0, 0, 1, -1 };
        int minutes = 0;
        while (head < tail && fresh > 0) {
            int levelEnd = tail;
            while (head < levelEnd) {
                int cell = q[head++], i = cell / c, j = cell % c;
                for (int d = 0; d < 4; d++) {
                    int ni = i + dr[d], nj = j + dc[d];
                    if (ni < 0 || nj < 0 || ni >= r || nj >= c || g[ni][nj] != 1) continue;
                    g[ni][nj] = 2;
                    fresh--;
                    q[tail++] = ni * c + nj;
                }
            }
            minutes++;
        }
        System.out.println(fresh == 0 ? minutes : -1);
    }
}`), tc: 'O(r · c)', sc: 'O(r · c)', why: 'Each cell enters the queue at most once.', gain: 'Linear in the grid.' },
    ],
    edgeCases: ['No fresh oranges at the start: 0.', 'Fresh oranges but no rotten ones: −1.', 'Stop when fresh hits 0, or an extra empty level adds a minute.'],
    related: ['a2z-number-of-islands', 'a2z-flood-fill', '/t/graphs'],
  },
  {
    id: 'a2z-lru-cache',
    gist: `A key-value cache with a fixed capacity: get(key) returns the value or −1, put(key, value) inserts or updates, and when the cache is full a new key evicts the least recently used one (used means read with get or written with put). ${CACHE_IO}`,
    example: 'capacity 2: put 1 1, put 2 2, get 1 → 1, put 3 3 (evicts 2), get 2 → −1, put 4 4 (evicts 1), get 1 → −1, get 3 → 3.',
    intuition: 'You need two things in O(1): find a key (a hash map) and know the usage order, moving a key to the front when used and dropping the back (a doubly linked list, where unlinking a known node is O(1)). The map stores pointers to list nodes, so get finds the node, unlinks it and puts it at the front.',
    pattern: { name: 'Hash map plus doubly linked list', signals: ['O(1) lookup and O(1) reorder', 'Evict by recency'] },
    dryRun: {
      input: 'capacity 2: put 1, put 2, get 1, put 3',
      steps: [
        { note: 'List front→back: 2, 1.', state: '2 1' },
        { note: 'get 1 moves 1 to the front.', state: '1 2' },
        { note: 'put 3 when full: drop the back (2), add 3 at the front.', state: '3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Map plus timestamps', idea: 'Store the last-used time with each key; on eviction scan for the smallest.', code: java`
Map<Integer, int[]> m = new HashMap<>();   // key -> {value, lastUsed}
// evict: loop over all entries to find the minimum lastUsed`, tc: 'get O(1), put O(capacity) on eviction', sc: 'O(capacity)', why: 'Eviction scans the whole cache.' },
      { level: 'better', name: 'LinkedHashMap in access order', idea: 'Java’s LinkedHashMap already keeps a linked list; removeEldestEntry handles eviction.', code: java`
Map<Integer, Integer> m = new LinkedHashMap<>(16, 0.75f, true) {
    protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > cap; }
};`, tc: 'O(1)', sc: 'O(capacity)', why: 'Correct and short; interviewers usually want you to build it.' },
      { level: 'optimal', name: 'Hand-built map and doubly linked list', idea: 'Sentinel head and tail nodes make unlink and insert branch-free.', code: prog(HEAD, java`
    static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }

    static class LRUCache {
        final int cap;
        final Map<Integer, Node> map = new HashMap<>();
        final Node head = new Node(0, 0), tail = new Node(0, 0);   // head side = most recent
        LRUCache(int cap) { this.cap = cap; head.next = tail; tail.prev = head; }

        void unlink(Node x) { x.prev.next = x.next; x.next.prev = x.prev; }
        void addFront(Node x) { x.next = head.next; x.prev = head; head.next.prev = x; head.next = x; }

        int get(int key) {
            Node x = map.get(key);
            if (x == null) return -1;
            unlink(x); addFront(x);
            return x.val;
        }

        void put(int key, int val) {
            Node x = map.get(key);
            if (x != null) { x.val = val; unlink(x); addFront(x); return; }
            if (map.size() == cap) {                 // evict least recently used
                Node old = tail.prev;
                unlink(old);
                map.remove(old.key);
            }
            x = new Node(key, val);
            map.put(key, x);
            addFront(x);
        }
    }
`, CACHE_MAIN('LRUCache')), tc: 'O(1) per operation', sc: 'O(capacity)', why: 'Every step is a map lookup or a few pointer changes.', gain: 'Eviction drops from O(capacity) to O(1).' },
    ],
    edgeCases: ['put on an existing key updates the value and counts as a use.', 'The node must store its key, so eviction can remove it from the map.', 'Capacity 1: every new key evicts the old one.'],
    related: ['a2z-lfu-cache', 'a2z-dll-delete-key', '/t/linked-list'],
  },
  {
    id: 'a2z-lfu-cache',
    gist: `A key-value cache with a fixed capacity that evicts the least frequently used key when full; among keys used equally often, it evicts the least recently used. get and put both count as a use. ${CACHE_IO}`,
    example: 'capacity 2: put 1 1, put 2 2, get 1 → 1, put 3 3 (evicts 2: used once), get 2 → −1, get 3 → 3, put 4 4 (1 and 3 both used twice; 1 is older, evicted), get 1 → −1.',
    intuition: 'Group keys by how often they were used: one recency list per frequency (a LinkedHashSet keeps insertion order). A use moves the key from list f to list f + 1. Track the smallest frequency that still has keys; eviction takes the oldest key from that list. A new key always has frequency 1, so the minimum resets to 1 after an insert.',
    pattern: { name: 'Frequency buckets of recency lists', signals: ['Evict by count, ties by recency', 'Everything in O(1)'] },
    dryRun: {
      input: 'capacity 2: put 1, put 2, get 1, put 3',
      steps: [
        { note: 'freq 1: [1 2].', state: 'min 1' },
        { note: 'get 1: freq 1: [2], freq 2: [1].', state: 'min 1' },
        { note: 'put 3 when full: evict oldest of freq 1 → 2. Add 3 to freq 1.', state: 'freq 1 [3], freq 2 [1]' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Scan on eviction', idea: 'Store (value, count, last used) per key and scan for the victim.', code: java`
// evict: the key with the smallest count, breaking ties by the smallest lastUsed`, tc: 'O(capacity) per eviction', sc: 'O(capacity)', why: 'Each eviction looks at every key.' },
      { level: 'better', name: 'Ordered set of (count, time, key)', idea: 'A TreeSet sorted by count then time; the first element is the victim.', code: java`
TreeSet<long[]> order = new TreeSet<>((x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(x[1], y[1]));`, tc: 'O(log capacity)', sc: 'O(capacity)', why: 'Fast, but not O(1).' },
      { level: 'optimal', name: 'Frequency map of LinkedHashSets plus a min counter', idea: 'All operations touch a constant number of hash structures.', code: prog(HEAD, java`
    static class LFUCache {
        final int cap;
        final Map<Integer, Integer> val = new HashMap<>(), freq = new HashMap<>();
        final Map<Integer, LinkedHashSet<Integer>> bucket = new HashMap<>();
        int minFreq = 0;
        LFUCache(int cap) { this.cap = cap; }

        void touch(int key) {                         // move key from f to f + 1
            int f = freq.get(key);
            freq.put(key, f + 1);
            LinkedHashSet<Integer> b = bucket.get(f);
            b.remove(key);
            if (b.isEmpty()) { bucket.remove(f); if (minFreq == f) minFreq = f + 1; }
            bucket.computeIfAbsent(f + 1, z -> new LinkedHashSet<>()).add(key);
        }

        int get(int key) {
            if (!val.containsKey(key)) return -1;
            touch(key);
            return val.get(key);
        }

        void put(int key, int value) {
            if (cap == 0) return;
            if (val.containsKey(key)) { val.put(key, value); touch(key); return; }
            if (val.size() == cap) {
                LinkedHashSet<Integer> b = bucket.get(minFreq);
                int victim = b.iterator().next();      // oldest among the least used
                b.remove(victim);
                if (b.isEmpty()) bucket.remove(minFreq);
                val.remove(victim); freq.remove(victim);
            }
            val.put(key, value);
            freq.put(key, 1);
            bucket.computeIfAbsent(1, z -> new LinkedHashSet<>()).add(key);
            minFreq = 1;
        }
    }
`, CACHE_MAIN('LFUCache')), tc: 'O(1) average per operation', sc: 'O(capacity)', why: 'No scans and no sorting.', gain: 'From O(log n) to O(1).' },
    ],
    edgeCases: ['Updating an existing key counts as a use.', 'After an insert minFreq is always 1.', 'Capacity 0: store nothing.'],
    related: ['a2z-lru-cache', '/t/linked-list'],
  },
];
