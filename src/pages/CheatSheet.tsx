import { Link } from 'react-router-dom';
import { CodeBlock } from '../components/Code';
import { java } from '../content/util';

const COLLECTIONS: [string, string, string, string, string][] = [
  ['ArrayList', 'get(i) O(1)', 'add() amortised O(1)', 'add(i, x) / remove(i) O(n)', 'contains O(n)'],
  ['LinkedList / ArrayDeque', 'peek ends O(1)', 'offer / push O(1)', 'poll / pop O(1)', 'get(i) O(n)'],
  ['HashMap / HashSet', 'get O(1) avg', 'put / add O(1) avg', 'remove O(1) avg', 'unordered'],
  ['TreeMap / TreeSet', 'get O(log n)', 'put O(log n)', 'floor / ceiling O(log n)', 'sorted keys'],
  ['PriorityQueue', 'peek O(1)', 'offer O(log n)', 'poll O(log n)', 'remove(x) O(n)'],
  ['int[] / String', 'index O(1)', 'Arrays.sort O(n log n)', 'substring O(k)', 'String is immutable'],
];

const SIZES: [string, string, string][] = [
  ['n ≤ 10', 'O(n!)', 'Permutations, brute-force backtracking'],
  ['n ≤ 20', 'O(2ⁿ)', 'Subsets, bitmask DP'],
  ['n ≤ 500', 'O(n³)', 'Floyd-Warshall, interval DP'],
  ['n ≤ 5,000', 'O(n²)', 'Simple DP, all pairs'],
  ['n ≤ 10⁶', 'O(n log n)', 'Sorting, heaps, binary search'],
  ['n ≤ 10⁸', 'O(n)', 'Two pointers, sliding window, hashing, prefix sums'],
  ['n > 10⁸', 'O(log n) or O(1)', 'Binary search on the answer, maths'],
];

const SIGNALS: [string, string, string][] = [
  ['Sorted array, find a value or boundary', 'Binary search', 'binary-search'],
  ['Pair or triple with a target sum', 'Two pointers (sorted) or HashMap', 'two-pointers'],
  ['Longest / shortest contiguous subarray or substring', 'Sliding window', 'sliding-window'],
  ['Subarray sum equals k', 'Prefix sum + HashMap', 'arrays-hashing'],
  ['Next greater / smaller element', 'Monotonic stack', 'stacks-queues'],
  ['Top k, kth largest, running median', 'Heap', 'heaps'],
  ['All combinations, permutations, subsets', 'Backtracking', 'recursion-backtracking'],
  ['Hierarchy, BST, ancestors', 'Tree DFS / BFS', 'trees'],
  ['Shortest path, connected parts, dependencies', 'BFS / DFS / Dijkstra / topo sort', 'graphs'],
  ['Intervals, scheduling, reach the end', 'Greedy (sort first)', 'greedy'],
  ['Count ways, min cost, max value with choices', 'Dynamic programming', 'dynamic-programming'],
  ['Linked list middle, cycle, kth from end', 'Fast and slow pointers', 'linked-list'],
];

const IDIOMS = java`
// Frequency map
Map<Character, Integer> freq = new HashMap<>();
for (char ch : s.toCharArray()) freq.merge(ch, 1, Integer::sum);

// Sort 2D array by first column, then second (descending)
Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(b[1], a[1]));

// Max-heap
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());

// Stack and queue: always ArrayDeque
Deque<Integer> stack = new ArrayDeque<>();   // push / pop / peek
Queue<int[]> q = new ArrayDeque<>();          // offer / poll / peek

// Build a string fast
StringBuilder sb = new StringBuilder();
sb.append('x').reverse().toString();

// Safe midpoint and overflow-safe math
int mid = lo + (hi - lo) / 2;
long product = (long) a * b;

// List of lists for an adjacency list
List<List<Integer>> adj = new ArrayList<>();
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());`;

export function CheatSheet() {
  return (
    <div className="page">
      <header className="topic-head">
        <div className="eyebrow">Reference</div>
        <h1>Cheat sheet</h1>
        <p className="lede">The tables to glance at before an interview: what the constraints allow, which pattern a problem is asking for, and what Java collections cost.</p>
      </header>

      <section className="block">
        <h2 className="section-title">Read the constraints first</h2>
        <p className="idea">About 10⁸ simple operations run in a second. The input size tells you the complexity the interviewer expects.</p>
        <div className="table-wrap">
          <table className="summary plain">
            <thead>
              <tr>
                <th>Input size</th>
                <th>Target</th>
                <th>Typical approach</th>
              </tr>
            </thead>
            <tbody>
              {SIZES.map(([n, c, a]) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td>
                    <code>{c}</code>
                  </td>
                  <td>{a}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2 className="section-title">Which pattern is this?</h2>
        <div className="table-wrap">
          <table className="summary plain">
            <thead>
              <tr>
                <th>If the problem says…</th>
                <th>Think</th>
              </tr>
            </thead>
            <tbody>
              {SIGNALS.map(([s, t, slug]) => (
                <tr key={s}>
                  <td>{s}</td>
                  <td>
                    <Link to={`/t/${slug}`}>{t}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2 className="section-title">Java collections cost</h2>
        <div className="table-wrap">
          <table className="summary plain">
            <thead>
              <tr>
                <th>Structure</th>
                <th>Read</th>
                <th>Insert</th>
                <th>Remove / other</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {COLLECTIONS.map((r) => (
                <tr key={r[0]}>
                  <td>
                    <code>{r[0]}</code>
                  </td>
                  <td>{r[1]}</td>
                  <td>{r[2]}</td>
                  <td>{r[3]}</td>
                  <td>{r[4]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="block">
        <h2 className="section-title">Java idioms worth memorising</h2>
        <CodeBlock code={IDIOMS} title="Snippets" />
      </section>

      <section className="block">
        <h2 className="section-title">How to talk through a problem</h2>
        <ol className="steps">
          <li>Repeat the problem and confirm the input size, edge cases and what to return.</li>
          <li>Say the brute force and its complexity out loud, even if you won't code it.</li>
          <li>Find the repeated work and name the pattern that removes it.</li>
          <li>State the optimal TC and SC before writing code.</li>
          <li>Code it, then dry-run a small example by hand, like the visualisers do.</li>
          <li>Test empty input, one element, duplicates, negatives and overflow.</li>
        </ol>
      </section>
    </div>
  );
}
