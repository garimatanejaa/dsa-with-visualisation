import { java } from '../../content/util';
import type { Lesson } from './types';

const prog = (...parts: string[]) => parts.join('\n');

const HEAD = java`
import java.io.*;
import java.util.*;

public class Main {`;

const INTS = java`
    static int[] ints(String line, int n) {
        StringTokenizer st = new StringTokenizer(line == null ? "" : line);
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = Integer.parseInt(st.nextToken());
        return a;
    }`;

const SNODE = java`
    static class Node {
        int val; Node next;
        Node(int v) { val = v; }
    }

    static Node build(int[] a) {                 // array -> singly linked list
        Node dummy = new Node(0), t = dummy;
        for (int v : a) { t.next = new Node(v); t = t.next; }
        return dummy.next;
    }

    static String show(Node h) {
        StringBuilder sb = new StringBuilder();
        for (Node p = h; p != null; p = p.next) sb.append(sb.length() > 0 ? " " : "").append(p.val);
        return sb.toString();
    }`;

const DNODE = java`
    static class Node {
        int val; Node prev, next;
        Node(int v) { val = v; }
    }

    static Node build(int[] a) {                 // array -> doubly linked list
        Node head = null, tail = null;
        for (int v : a) {
            Node x = new Node(v);
            if (head == null) head = x; else { tail.next = x; x.prev = tail; }
            tail = x;
        }
        return head;
    }

    // forward line, then backward line (proves the prev links are right)
    static void show(Node h) {
        StringBuilder f = new StringBuilder(), b = new StringBuilder();
        Node last = null;
        for (Node p = h; p != null; p = p.next) { f.append(f.length() > 0 ? " " : "").append(p.val); last = p; }
        for (Node p = last; p != null; p = p.prev) b.append(b.length() > 0 ? " " : "").append(p.val);
        System.out.println(f);
        System.out.println(b);
    }`;

const READ = java`
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] a = ints(br.readLine(), n);`;

export const A2Z_LL_D: Lesson[] = [
  {
    id: 'a2z-dll-delete-key',
    gist: 'Delete every node whose value equals a key from a doubly linked list. Here the program reads n, the values and the key, and prints the list forwards and then backwards.',
    example: '2 2 10 8 4 2 5 2, key 2 → 10 8 4 5 / 5 4 8 10.',
    intuition: 'In a doubly linked list a node knows both neighbours, so it can unlink itself: its previous node skips forward over it and its next node points back past it. The only special case is the head, which has no previous node, so the head moves on instead.',
    pattern: { name: 'Unlink in place, both directions', signals: ['Remove many nodes in one pass', 'Doubly linked list'] },
    dryRun: {
      input: '4\n2 1 2 3\n2',
      steps: [
        { note: 'Head 2 matches: head moves to 1, and 1.prev = null.', state: '1 2 3' },
        { note: '1 stays. 2 matches: 1.next = 3, 3.prev = 1.', state: '1 3' },
        { note: '3 stays. Done.', state: '1 3 / 3 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Copy the kept values into a new list', idea: 'Walk once, building a fresh list of values not equal to the key.', code: java`
List<Integer> keep = new ArrayList<>();
for (Node p = head; p != null; p = p.next) if (p.val != key) keep.add(p.val);
head = build(keep);`, tc: 'O(n)', sc: 'O(n)', why: 'Allocates a whole new list.' },
      { level: 'optimal', name: 'Unlink matching nodes', idea: 'Fix prev.next and next.prev around each match.', code: prog(HEAD, DNODE, INTS, java`
    static Node deleteAll(Node head, int key) {
        Node p = head;
        while (p != null) {
            Node nx = p.next;
            if (p.val == key) {
                if (p.prev != null) p.prev.next = p.next; else head = p.next;   // head case
                if (p.next != null) p.next.prev = p.prev;
            }
            p = nx;
        }
        return head;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        int key = Integer.parseInt(br.readLine().trim());
        show(deleteAll(build(a), key));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each node is visited once and unlinked in O(1).', gain: 'No new list.' },
    ],
    edgeCases: ['Every node matches: the result is empty.', 'Matches at the head or tail.', 'Save next before unlinking, then move on.'],
    related: ['a2z-dll-insert-delete', 'a2z-dll-remove-duplicates', '/t/linked-list'],
  },
  {
    id: 'a2z-dll-pair-sum',
    gist: 'A doubly linked list holds distinct values in increasing order. List every pair of values that adds up to a target, smaller value first. Here the program reads n, the values and the target, and prints the number of pairs followed by one pair per line, in increasing order of the first value.',
    example: '1 2 4 5 6 8 9, target 7 → 2 pairs: 1 6 and 2 5.',
    intuition: 'Sorted data plus a target sum is the classic two-pointer setup. Start one pointer at the head and one at the tail. If the sum is too small, move the left one forward; too big, move the right one back; equal, record it and move both. The prev links are what let the right pointer walk backwards.',
    pattern: { name: 'Two pointers from both ends', signals: ['Sorted values', 'Pair with a target sum', 'Doubly linked, so you can walk backwards'] },
    viz: 'two-pointers',
    dryRun: {
      input: '7\n1 2 4 5 6 8 9\n7',
      steps: [
        { note: 'L = 1, R = 9: 10 > 7, move R to 8, then 6.', state: 'L 1, R 6' },
        { note: '1 + 6 = 7: record 1 6. Move both: L 2, R 5.', state: 'pairs: 1 6' },
        { note: '2 + 5 = 7: record. Move both: L 4, R 4. They met, stop.', state: '2 pairs' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Every pair', idea: 'Two nested walks.', code: java`
for (Node p = head; p != null; p = p.next)
    for (Node q = p.next; q != null; q = q.next)
        if (p.val + q.val == target) pairs.add(new int[]{p.val, q.val});`, tc: 'O(n²)', sc: 'O(1)', why: 'Ignores that the list is sorted.' },
      { level: 'optimal', name: 'Left and right pointers', idea: 'Close in from both ends.', code: prog(HEAD, DNODE, INTS, java`
    public static void main(String[] args) throws IOException {`, READ, java`
        int target = Integer.parseInt(br.readLine().trim());
        Node left = build(a), right = left;
        while (right != null && right.next != null) right = right.next;   // tail
        StringBuilder out = new StringBuilder();
        int count = 0;
        while (left != null && right != null && left != right && left.prev != right) {
            long s = (long) left.val + right.val;
            if (s == target) {
                out.append(left.val).append(' ').append(right.val).append('\n');
                count++;
                left = left.next; right = right.prev;
            } else if (s < target) left = left.next;
            else right = right.prev;
        }
        System.out.print(count + "\n" + out);
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each step moves at least one pointer inward.', gain: 'Linear instead of quadratic.' },
    ],
    edgeCases: ['Stop when the pointers meet or cross: left == right or left.prev == right.', 'No pairs: print 0.', 'Use a long sum if values are large.'],
    related: ['a2z-two-sum', 'a2z-three-sum', 'a2z-two-sum-bst', '/t/two-pointers'],
  },
  {
    id: 'a2z-dll-remove-duplicates',
    gist: 'A doubly linked list is sorted. Remove nodes so that each value appears once. Here the program reads n and the values and prints the list forwards and then backwards.',
    example: '1 1 1 2 3 4 → 1 2 3 4 / 4 3 2 1.',
    intuition: 'In a sorted list equal values sit side by side. For each kept node, skip over the run of following nodes with the same value and link the kept node straight to the first different one, fixing that node’s prev link too.',
    pattern: { name: 'Skip runs of equal neighbours', signals: ['Sorted list', 'Remove duplicates in place'] },
    dryRun: {
      input: '6\n1 1 1 2 3 3',
      steps: [
        { note: 'At 1: skip the next two 1s, link 1 ⇄ 2.', state: '1 2 3 3' },
        { note: 'At 2: next is 3, different. Move on.', state: '' },
        { note: 'At 3: skip the second 3; 3.next = null.', state: '1 2 3 / 3 2 1' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash set of seen values', idea: 'Delete any node whose value was seen before; works even unsorted.', code: java`
Set<Integer> seen = new HashSet<>();
for (Node p = head; p != null; p = p.next) if (!seen.add(p.val)) unlink(p);`, tc: 'O(n)', sc: 'O(n)', why: 'Does not use the sorted order, so pays for a set.' },
      { level: 'optimal', name: 'Jump over each run', idea: 'Link each node to the next different value.', code: prog(HEAD, DNODE, INTS, java`
    static Node dedupe(Node head) {
        for (Node p = head; p != null; p = p.next) {
            Node q = p.next;
            while (q != null && q.val == p.val) q = q.next;   // end of the run
            p.next = q;
            if (q != null) q.prev = p;
        }
        return head;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        show(dedupe(build(a)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each node is passed over once.', gain: 'No set.' },
    ],
    edgeCases: ['All values equal: one node remains.', 'Empty list.', 'Fix q.prev, or the backward walk still sees the removed nodes.'],
    related: ['a2z-remove-duplicates-sorted', 'a2z-dll-delete-key', '/t/linked-list'],
  },
  {
    id: 'a2z-reverse-k-group',
    gist: 'Reverse the nodes of a singly linked list k at a time. If the last group has fewer than k nodes, leave it as it is. Here the program reads n, the values and k, and prints the result.',
    example: '1 2 3 4 5 with k = 2 → 2 1 4 3 5. With k = 3 → 3 2 1 4 5.',
    intuition: 'Work group by group. Before reversing, check that k nodes are left. Reverse those k nodes the usual way; the group’s old first node becomes its last, so it is where the next group must be attached. Keep a pointer to the tail of the previous group so you can hook the new group head onto it.',
    pattern: { name: 'Reverse a block, then stitch', signals: ['Reverse in fixed-size groups', 'Leave a short tail alone', 'Constant extra memory'] },
    dryRun: {
      input: '5\n1 2 3 4 5\n2',
      steps: [
        { note: 'Group 1 2 has k nodes: reverse to 2 1. prevTail = dummy, link dummy → 2.', state: '2 1 | 3 4 5' },
        { note: 'Group 3 4: reverse to 4 3. Link 1 → 4.', state: '2 1 4 3 | 5' },
        { note: 'Only 5 is left, fewer than 2: link 3 → 5 and stop.', state: '2 1 4 3 5' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Reverse values through an array', idea: 'Copy values, reverse each full block of k in the array, write back.', code: java`
int[] v = toArray(head);
for (int s = 0; s + k <= v.length; s += k) reverse(v, s, s + k - 1);
writeBack(head, v);`, tc: 'O(n)', sc: 'O(n)', why: 'Changes values, not links, and uses an array.' },
      { level: 'optimal', name: 'Reverse each group in place', idea: 'Count k ahead, reverse, connect to the previous group’s tail.', code: prog(HEAD, SNODE, INTS, java`
    static Node reverseKGroup(Node head, int k) {
        Node dummy = new Node(0); dummy.next = head;
        Node prevTail = dummy;
        while (true) {
            Node kth = prevTail;
            for (int i = 0; i < k && kth != null; i++) kth = kth.next;
            if (kth == null) break;                  // fewer than k nodes left
            Node groupHead = prevTail.next, after = kth.next;
            Node prev = after, cur = groupHead;      // reverse k nodes, last one points to 'after'
            while (cur != after) { Node nx = cur.next; cur.next = prev; prev = cur; cur = nx; }
            prevTail.next = kth;                     // kth is the new group head
            prevTail = groupHead;                    // old head is the new group tail
        }
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        int k = Integer.parseInt(br.readLine().trim());
        System.out.println(show(reverseKGroup(build(a), k)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Each node is reversed once; the count-ahead is also linear overall.', gain: 'No array; links move, not values.' },
    ],
    edgeCases: ['k = 1: unchanged.', 'k = n: the whole list reverses.', 'n not a multiple of k: the tail stays in order.'],
    related: ['a2z-reverse-ll', 'a2z-rotate-list', '/t/linked-list'],
    viz: 'reverse',
  },
  {
    id: 'a2z-rotate-list',
    gist: 'Rotate a singly linked list to the right by k places: the last k nodes move to the front. Here the program reads n, the values and k (0 ≤ k ≤ 2·10⁹), and prints the result.',
    example: '1 2 3 4 5 with k = 2 → 4 5 1 2 3. 0 1 2 with k = 4 → 2 0 1.',
    intuition: 'Rotating by the length changes nothing, so only k mod n matters. Find the length and the tail, link the tail to the head to make a ring, then walk n − k mod n steps from the old tail: that node is the new tail. Its next is the new head; cut the ring there.',
    pattern: { name: 'Close into a ring, cut in the right place', signals: ['Rotate a list', 'k can be larger than n'] },
    dryRun: {
      input: '5\n1 2 3 4 5\n2',
      steps: [
        { note: 'Length 5, tail 5. k mod 5 = 2.', state: '' },
        { note: 'Make a ring: 5 → 1. Walk 5 − 2 = 3 steps from 5: 1, 2, 3. New tail = 3.', state: '' },
        { note: 'New head = 3.next = 4. Cut 3 → null.', state: '4 5 1 2 3' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Rotate one step k times', idea: 'Each time, move the last node to the front.', code: java`
for (int r = 0; r < k; r++) {
    Node prev = null, t = head;
    while (t.next != null) { prev = t; t = t.next; }
    prev.next = null; t.next = head; head = t;
}`, tc: 'O(n·k)', sc: 'O(1)', why: 'k up to 2·10⁹ makes this hopeless.' },
      { level: 'optimal', name: 'Ring and cut', idea: 'Length, k mod n, one walk.', code: prog(HEAD, SNODE, INTS, java`
    static Node rotateRight(Node head, long k) {
        if (head == null || head.next == null) return head;
        int n = 1; Node tail = head;
        while (tail.next != null) { tail = tail.next; n++; }
        int r = (int) (k % n);
        if (r == 0) return head;
        tail.next = head;                        // ring
        Node newTail = tail;
        for (int i = 0; i < n - r; i++) newTail = newTail.next;
        Node newHead = newTail.next;
        newTail.next = null;                     // cut
        return newHead;
    }

    public static void main(String[] args) throws IOException {`, READ, java`
        long k = Long.parseLong(br.readLine().trim());
        System.out.println(show(rotateRight(build(a), k)));
    }
}`), tc: 'O(n)', sc: 'O(1)', why: 'Two walks at most, whatever k is.', gain: 'Independent of k.' },
    ],
    edgeCases: ['k is a multiple of n: unchanged.', 'Empty or one-node list.', 'k larger than n: take k mod n first.'],
    related: ['a2z-rotate-array', 'a2z-reverse-k-group', '/t/linked-list'],
  },
  {
    id: 'a2z-flatten-ll',
    gist: 'Each node of a main list has a next pointer (to the next main node) and a child pointer to a sorted vertical list; the main nodes themselves are in increasing order. Flatten everything into one sorted list joined by child pointers. Here the program reads m, then m lines “len v1 … vlen” giving each vertical list from its main node down, and prints the flattened list.',
    example: 'Columns 5 7 8 30 | 10 20 | 19 22 50 | 28 35 40 45 → 5 7 8 10 19 20 22 28 30 35 40 45 50.',
    intuition: 'Every vertical list is already sorted, so this is merging sorted lists. Flatten the main list from the right: the flattened rest is one sorted list, and merging the current column into it gives a bigger sorted list. Merging only relinks child pointers, so no new nodes are made.',
    pattern: { name: 'Repeated merge of sorted lists', signals: ['Many sorted lists', 'Output one sorted list', 'Relink, do not copy'] },
    viz: 'merge',
    dryRun: {
      input: '3\n2 5 30\n2 10 20\n1 19',
      steps: [
        { note: 'Flatten from the right: last column is 19.', state: '19' },
        { note: 'Merge 10 20 with 19.', state: '10 19 20' },
        { note: 'Merge 5 30 with 10 19 20.', state: '5 10 19 20 30' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Collect, sort, rebuild', idea: 'Put every value in an array, sort, make a new child-linked list.', code: java`
List<Integer> v = new ArrayList<>();
for (Node c = head; c != null; c = c.next) for (Node p = c; p != null; p = p.child) v.add(p.val);
Collections.sort(v); // then build a new list`, tc: 'O(N log N)', sc: 'O(N)', why: 'Ignores that the columns are already sorted and allocates new nodes.' },
      { level: 'better', name: 'Min heap of column heads', idea: 'Always take the smallest current head, like merging k sorted lists.', code: java`
PriorityQueue<Node> pq = new PriorityQueue<>((x, y) -> x.val - y.val);
for (Node c = head; c != null; c = c.next) pq.add(c);
while (!pq.isEmpty()) { Node x = pq.poll(); tail.child = x; tail = x; if (x.child != null) pq.add(x.child); }`, tc: 'O(N log m)', sc: 'O(m)', why: 'Fast, but needs a heap.' },
      { level: 'optimal', name: 'Merge from the right', idea: 'flatten(node) = merge(node’s column, flatten(node.next)).', code: prog(HEAD, INTS, java`
    static class Node {
        int val; Node next, child;
        Node(int v) { val = v; }
    }

    static Node merge(Node a, Node b) {               // merge two child-linked sorted lists
        Node dummy = new Node(0), t = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { t.child = a; a = a.child; } else { t.child = b; b = b.child; }
            t = t.child;
            t.next = null;
        }
        t.child = (a != null) ? a : b;
        return dummy.child;
    }

    static Node flatten(Node head) {
        Node result = null;
        java.util.ArrayDeque<Node> cols = new java.util.ArrayDeque<>();
        for (Node c = head; c != null; c = c.next) cols.push(c);   // right to left without deep recursion
        while (!cols.isEmpty()) {
            Node c = cols.pop();
            c.next = null;
            result = merge(c, result);
        }
        return result;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int m = Integer.parseInt(br.readLine().trim());
        Node head = null, prevCol = null;
        for (int i = 0; i < m; i++) {
            StringTokenizer st = new StringTokenizer(br.readLine());
            int len = Integer.parseInt(st.nextToken());
            Node top = null, t = null;
            for (int j = 0; j < len; j++) {
                Node x = new Node(Integer.parseInt(st.nextToken()));
                if (top == null) top = x; else t.child = x;
                t = x;
            }
            if (head == null) head = top; else prevCol.next = top;
            prevCol = top;
        }
        StringBuilder sb = new StringBuilder();
        for (Node p = flatten(head); p != null; p = p.child) sb.append(sb.length() > 0 ? " " : "").append(p.val);
        System.out.println(sb);
    }
}`), tc: 'O(N·m) in the worst case', sc: 'O(m) for the column stack', why: 'No new nodes and only child pointers change. Merging from the right is what interviewers expect here.', gain: 'No heap or copy; use the heap version when m is large.' },
    ],
    edgeCases: ['One column: already flat.', 'Clear the next pointers in the result so only child links remain.', 'Columns of length 1.'],
    related: ['a2z-merge-k-sorted-lists', 'a2z-sort-ll', '/t/linked-list'],
  },
  {
    id: 'a2z-copy-random-list',
    gist: 'Each node of a list has a next pointer and a random pointer that may point to any node or null. Make a deep copy: new nodes only, with the same values, next links and random links. Here the program reads n, the values and each node’s random index (−1 for null); it prints the copy’s values, its random indexes, and true if no copied node is one of the original nodes.',
    example: 'values 7 13 11 10 1, randoms −1 0 4 2 0 → the same two lines and true.',
    intuition: 'The hard part is the random pointer: when you copy a node, the node its random points to may not be copied yet. One fix is a map from each old node to its copy. To avoid the map, put each copy right after its original (A → A′ → B → B′ …). Then A′.random is simply A.random.next. Finally unzip the two lists.',
    pattern: { name: 'Interleave copies, then unzip', signals: ['Deep copy with extra pointers', 'Old node to new node lookup', 'O(1) extra space'] },
    dryRun: {
      input: '3\n1 2 3\n2 0 -1',
      steps: [
        { note: 'Interleave: 1 → 1′ → 2 → 2′ → 3 → 3′.', state: '' },
        { note: '1.random = 3, so 1′.random = 3.next = 3′. 2.random = 1, so 2′.random = 1′. 3′.random = null.', state: '' },
        { note: 'Unzip into 1 2 3 and 1′ 2′ 3′.', state: '1 2 3 / 2 0 -1 / true' },
      ],
    },
    approaches: [
      { level: 'brute', name: 'Hash map old → new', idea: 'First pass makes copies; second pass sets next and random through the map.', code: java`
Map<Node, Node> copy = new HashMap<>();
for (Node p = head; p != null; p = p.next) copy.put(p, new Node(p.val));
for (Node p = head; p != null; p = p.next) {
    copy.get(p).next = copy.get(p.next);
    copy.get(p).random = copy.get(p.random);
}
return copy.get(head);`, tc: 'O(n)', sc: 'O(n) for the map', why: 'Clear and common, but the map is extra memory.' },
      { level: 'optimal', name: 'Interleave, set randoms, unzip', idea: 'The copy of X is always X.next during the middle step.', code: prog(HEAD, INTS, java`
    static class Node {
        int val; Node next, random;
        Node(int v) { val = v; }
    }

    static Node copyRandomList(Node head) {
        for (Node p = head; p != null; p = p.next.next) {          // 1. A -> A' -> B
            Node c = new Node(p.val);
            c.next = p.next;
            p.next = c;
        }
        for (Node p = head; p != null; p = p.next.next)            // 2. randoms
            p.next.random = (p.random == null) ? null : p.random.next;
        Node dummy = new Node(0), t = dummy;
        for (Node p = head; p != null; p = p.next) {               // 3. unzip
            Node c = p.next;
            p.next = c.next;
            t.next = c; t = c;
        }
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        int[] v = ints(br.readLine(), n), r = ints(br.readLine(), n);
        Node[] orig = new Node[n];
        for (int i = 0; i < n; i++) orig[i] = new Node(v[i]);
        for (int i = 0; i < n; i++) {
            if (i + 1 < n) orig[i].next = orig[i + 1];
            orig[i].random = r[i] < 0 ? null : orig[r[i]];
        }
        Node copy = copyRandomList(n == 0 ? null : orig[0]);
        Map<Node, Integer> idx = new IdentityHashMap<>();
        int i = 0;
        for (Node p = copy; p != null; p = p.next) idx.put(p, i++);
        Set<Node> old = Collections.newSetFromMap(new IdentityHashMap<>());
        old.addAll(Arrays.asList(orig));
        StringBuilder a = new StringBuilder(), b = new StringBuilder();
        boolean deep = true;
        for (Node p = copy; p != null; p = p.next) {
            a.append(a.length() > 0 ? " " : "").append(p.val);
            b.append(b.length() > 0 ? " " : "").append(p.random == null ? -1 : idx.getOrDefault(p.random, -2));
            if (old.contains(p) || (p.random != null && old.contains(p.random))) deep = false;
        }
        System.out.println(a);
        System.out.println(b);
        System.out.println(deep);
    }
}`), tc: 'O(n)', sc: 'O(1) besides the copy itself', why: 'Three linear passes and no map.', gain: 'No hash map; the original list is restored.' },
    ],
    edgeCases: ['Empty list.', 'A random pointing at its own node.', 'Restore the original list’s next links during the unzip.'],
    related: ['a2z-lru-cache', 'a2z-flatten-ll', '/t/linked-list'],
  },
];
