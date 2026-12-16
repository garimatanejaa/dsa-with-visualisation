import type { Topic } from '../lib/types';
import { java } from './util';

export const sorting: Topic = {
  slug: 'sorting',
  title: 'Sorting',
  mono: 'So',
  hue: 30,
  short: 'Bubble to merge to quick. Sorting is often the step that unlocks the rest.',
  viz: 'sort',
  concept: {
    idea:
      'Sorting is often the first step that makes a problem easy: two pointers, greedy choices, binary search and duplicate detection all work on ordered data. Know the trade-offs: simple O(n²) sorts, O(n log n) merge, quick and heap sort, and O(n + k) counting sort when values are small.',
    when: [
      'You need order to use two pointers, binary search or a greedy pass.',
      'Grouping equal items or finding duplicates.',
      'Intervals: sort by start (merging) or by end (scheduling).',
      'Values come from a tiny range (0, 1, 2 or ages): counting sort.',
    ],
    patterns: [
      { name: 'Merge sort', signal: '"count inversions", "stable"', desc: 'Split, sort halves, merge. Always O(n log n); the merge step can count cross pairs.' },
      { name: 'Partition / quickselect', signal: '"kth smallest", "in place"', desc: 'Put a pivot in its final spot. Recurse into one side only for selection.' },
      { name: 'Counting / bucket', signal: '"values 0..k", "frequency"', desc: 'Count each value, then write them back in order.' },
      { name: 'Custom comparator', signal: '"sort by … then by …"', desc: 'Compare by the primary key, break ties by the secondary.' },
    ],
    template: {
      title: 'Comparators that never overflow',
      code: java`
// intervals by start, ties by end descending
Arrays.sort(intervals, (a, b) -> a[0] != b[0]
        ? Integer.compare(a[0], b[0])
        : Integer.compare(b[1], a[1]));

// strings by length, then alphabetically
words.sort(Comparator.comparingInt(String::length)
        .thenComparing(Comparator.naturalOrder()));`,
    },
    pitfalls: [
      '(a, b) -> a - b overflows for large or negative values. Use Integer.compare.',
      'Arrays.sort(int[]) cannot take a comparator. Box into Integer[] or sort int[][] rows.',
      'Sorting loses the original indices. Sort an index array if you need them.',
      'Naive quicksort is O(n²) on sorted input. Pick a random pivot.',
    ],
    java: [
      'Arrays.sort(int[]) uses dual-pivot quicksort; object sorts use TimSort, which is stable.',
      'Collections.sort(list) and list.sort(cmp) are O(n log n) and stable.',
    ],
  },
  problems: [
    {
      id: 'sort-colors',
      title: 'Sort Colors',
      difficulty: 'Medium',
      statement: 'Sort an array containing only 0, 1 and 2 in place (the Dutch national flag problem).',
      example: 'nums = [2, 0, 2, 1, 1, 0]  →  [0, 0, 1, 1, 2, 2]',
      approaches: [
        {
          level: 'brute',
          name: 'Library sort',
          idea: 'Just sort it.',
          code: java`
public void sortColors(int[] nums) {
    Arrays.sort(nums);
}`,
          tc: 'O(n log n)',
          sc: 'O(log n)',
          why: 'General-purpose sort; ignores that only three values exist.',
        },
        {
          level: 'better',
          name: 'Counting sort (two passes)',
          idea: 'Count 0s, 1s and 2s, then overwrite the array.',
          code: java`
public void sortColors(int[] nums) {
    int[] count = new int[3];
    for (int x : nums) count[x]++;
    int i = 0;
    for (int c = 0; c < 3; c++)
        while (count[c]-- > 0) nums[i++] = c;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Two passes over the array.',
        },
        {
          level: 'optimal',
          name: 'Dutch flag, one pass',
          idea: 'Keep [0..low) as 0s, [low..mid) as 1s, (high..end] as 2s. Look at nums[mid] and swap it into its zone.',
          code: java`
public void sortColors(int[] nums) {
    int low = 0, mid = 0, high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums, low++, mid++);
        else if (nums[mid] == 1) mid++;
        else swap(nums, mid, high--);   // new nums[mid] is unchecked, so don't move mid
    }
}
private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Single pass; each step shrinks the unknown zone by one.',
        },
      ],
    },
    {
      id: 'sort-array',
      title: 'Sort an Array',
      difficulty: 'Medium',
      statement: 'Sort an integer array in ascending order without using the library sort.',
      example: 'nums = [5, 2, 3, 1]  →  [1, 2, 3, 5]',
      approaches: [
        {
          level: 'brute',
          name: 'Insertion sort',
          idea: 'Grow a sorted prefix. Shift bigger elements right and drop the key into the gap.',
          code: java`
public int[] sortArray(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
    return a;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'Worst case shifts every element on every insert. Fast on nearly sorted input (O(n)).',
        },
        {
          level: 'better',
          name: 'Merge sort',
          idea: 'Split in half, sort each half recursively, merge two sorted halves in linear time.',
          code: java`
public int[] sortArray(int[] a) {
    mergeSort(a, new int[a.length], 0, a.length - 1);
    return a;
}
private void mergeSort(int[] a, int[] tmp, int l, int r) {
    if (l >= r) return;
    int mid = (l + r) / 2;
    mergeSort(a, tmp, l, mid);
    mergeSort(a, tmp, mid + 1, r);
    int i = l, j = mid + 1, k = l;
    while (i <= mid && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = l; k <= r; k++) a[k] = tmp[k];
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'log n levels, O(n) merging per level. Needs a buffer. Stable.',
        },
        {
          level: 'optimal',
          name: 'Heap sort (in place)',
          idea: 'Turn the array into a max-heap, then repeatedly swap the max to the end and repair the heap on the shorter prefix.',
          code: java`
public int[] sortArray(int[] a) {
    int n = a.length;
    for (int i = n / 2 - 1; i >= 0; i--) sink(a, i, n);   // build max-heap in O(n)
    for (int end = n - 1; end > 0; end--) {
        swap(a, 0, end);     // current max goes to its final place
        sink(a, 0, end);     // fix the heap on a[0..end)
    }
    return a;
}
private void sink(int[] a, int i, int n) {
    while (true) {
        int l = 2 * i + 1, r = l + 1, big = i;
        if (l < n && a[l] > a[big]) big = l;
        if (r < n && a[r] > a[big]) big = r;
        if (big == i) return;
        swap(a, i, big);
        i = big;
    }
}
private void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
          tc: 'O(n log n)',
          sc: 'O(1)',
          why: 'Guaranteed n log n like merge sort, but in place. Not stable.',
        },
      ],
      takeaway: 'Merge sort: guaranteed and stable. Quick sort: fastest in practice. Heap sort: guaranteed and in place.',
    },
    {
      id: 'count-inversions',
      title: 'Count Inversions',
      difficulty: 'Hard',
      statement: 'Count pairs (i, j) with i < j and a[i] > a[j]. It measures how far an array is from sorted.',
      example: 'a = [8, 4, 2, 1]  →  6',
      approaches: [
        {
          level: 'brute',
          name: 'Check every pair',
          idea: 'Count pairs that are out of order.',
          code: java`
public long countInversions(int[] a) {
    long inv = 0;
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++)
            if (a[i] > a[j]) inv++;
    return inv;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'All pairs.',
        },
        {
          level: 'optimal',
          name: 'Count during merge sort',
          idea: 'While merging two sorted halves, when a right element is taken before a[i], it is smaller than every remaining left element a[i..mid].',
          code: java`
public long countInversions(int[] a) {
    return sort(a, new int[a.length], 0, a.length - 1);
}
private long sort(int[] a, int[] tmp, int l, int r) {
    if (l >= r) return 0;
    int mid = (l + r) / 2;
    long inv = sort(a, tmp, l, mid) + sort(a, tmp, mid + 1, r);
    int i = l, j = mid + 1, k = l;
    while (i <= mid && j <= r) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else {
            inv += mid - i + 1;        // a[i..mid] are all bigger than a[j]
            tmp[k++] = a[j++];
        }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= r) tmp[k++] = a[j++];
    for (k = l; k <= r; k++) a[k] = tmp[k];
    return inv;
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'Same work as merge sort plus O(1) counting per step.',
        },
      ],
    },
  ],
};

export const linkedList: Topic = {
  slug: 'linked-list',
  title: 'Linked Lists',
  mono: 'Ll',
  hue: 330,
  short: 'Pointer surgery: dummy heads, slow and fast pointers, in-place reversal.',
  viz: 'reverse',
  concept: {
    idea:
      'A linked list gives up O(1) indexing in exchange for O(1) insert and delete once you hold a node. Almost every problem is pointer surgery: save a reference before you overwrite it, use a dummy head so the first node is not a special case, and use slow and fast pointers to find the middle or detect a cycle without extra memory.',
    when: [
      'Reversing all or part of a list, or reordering it.',
      'Merging sorted lists.',
      'Cycle detection, or finding where a cycle starts.',
      'Finding the middle or the kth node from the end in one pass.',
    ],
    patterns: [
      { name: 'Dummy head', signal: 'head might change', desc: 'Point a fake node at head and return dummy.next at the end.' },
      { name: 'Slow and fast', signal: '"middle", "cycle"', desc: 'Fast moves two steps, slow one. They meet in a cycle; slow stops at the middle.' },
      { name: 'In-place reversal', signal: '"reverse", "palindrome list"', desc: 'prev, curr, next. Flip one arrow per step.' },
      { name: 'Gap pointers', signal: '"nth from end"', desc: 'Move one pointer n steps ahead, then move both until the lead hits the end.' },
    ],
    template: {
      title: 'Node class + slow/fast pointers',
      code: java`
class ListNode {
    int val;
    ListNode next;
    ListNode(int val) { this.val = val; }
}

// slow ends at the middle (the second middle for even length)
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}`,
    },
    pitfalls: [
      'Overwriting curr.next before saving it loses the rest of the list.',
      'fast.next.next throws NullPointerException unless you check fast.next first.',
      'Returning head instead of dummy.next when the head was removed.',
      'Relinking carelessly creates a cycle and an infinite loop.',
    ],
    java: [
      'java.util.LinkedList is doubly linked with O(1) addFirst / removeLast, but interviews use your own ListNode.',
      'Compare nodes with == (identity), not equals.',
    ],
  },
  problems: [
    {
      id: 'reverse-list',
      title: 'Reverse Linked List',
      difficulty: 'Easy',
      statement: 'Reverse a singly linked list and return the new head.',
      example: '1 → 2 → 3 → 4 → 5  →  5 → 4 → 3 → 2 → 1',
      approaches: [
        {
          level: 'brute',
          name: 'Stack of nodes',
          idea: 'Push every node, then pop them to rebuild the chain in reverse.',
          code: java`
public ListNode reverseList(ListNode head) {
    Deque<ListNode> stack = new ArrayDeque<>();
    for (ListNode cur = head; cur != null; cur = cur.next) stack.push(cur);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!stack.isEmpty()) {
        tail.next = stack.pop();
        tail = tail.next;
    }
    tail.next = null;          // the old head is now the tail
    return dummy.next;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Two passes, a stack holding every node.',
        },
        {
          level: 'better',
          name: 'Recursion',
          idea: 'Reverse the rest of the list, then make the next node point back to the current one.',
          code: java`
public ListNode reverseList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseList(head.next);
    head.next.next = head;   // the node after head points back to it
    head.next = null;
    return newHead;
}`,
          tc: 'O(n)',
          sc: 'O(n) call stack',
          why: 'One call per node. Very long lists can overflow the stack.',
        },
        {
          level: 'optimal',
          name: 'Iterative three pointers',
          idea: 'Walk once with prev, curr and next, flipping one arrow each step.',
          code: java`
public ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode next = curr.next;   // save
        curr.next = prev;            // flip
        prev = curr;                 // advance
        curr = next;
    }
    return prev;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'One pass, three references.',
        },
      ],
    },
    {
      id: 'linked-list-cycle',
      title: 'Linked List Cycle',
      difficulty: 'Easy',
      statement: 'Return true if the list has a cycle.',
      example: '3 → 2 → 0 → -4 → (back to 2)  →  true',
      approaches: [
        {
          level: 'better',
          name: 'HashSet of visited nodes',
          idea: 'If we ever reach a node we have already seen, there is a cycle.',
          code: java`
public boolean hasCycle(ListNode head) {
    Set<ListNode> seen = new HashSet<>();
    for (ListNode cur = head; cur != null; cur = cur.next) {
        if (!seen.add(cur)) return true;
    }
    return false;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Each node visited once, all stored.',
        },
        {
          level: 'optimal',
          name: "Floyd's tortoise and hare",
          idea: 'Fast moves two steps, slow one. Inside a cycle the gap shrinks by one each step, so they must meet.',
          code: java`
public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Fast reaches the end or catches slow within O(n) steps.',
        },
      ],
      takeaway: 'To find where the cycle starts: after they meet, move one pointer back to head and step both by one; they meet at the entry.',
    },
    {
      id: 'merge-two-lists',
      title: 'Merge Two Sorted Lists',
      difficulty: 'Easy',
      statement: 'Merge two sorted linked lists into one sorted list and return its head.',
      example: '1 → 2 → 4  and  1 → 3 → 4  →  1 → 1 → 2 → 3 → 4 → 4',
      approaches: [
        {
          level: 'brute',
          name: 'Collect, sort, rebuild',
          idea: 'Copy all values into a list, sort, create new nodes.',
          code: java`
public ListNode mergeTwoLists(ListNode a, ListNode b) {
    List<Integer> vals = new ArrayList<>();
    for (ListNode c = a; c != null; c = c.next) vals.add(c.val);
    for (ListNode c = b; c != null; c = c.next) vals.add(c.val);
    Collections.sort(vals);
    ListNode dummy = new ListNode(0), tail = dummy;
    for (int v : vals) {
        tail.next = new ListNode(v);
        tail = tail.next;
    }
    return dummy.next;
}`,
          tc: 'O((n+m) log(n+m))',
          sc: 'O(n+m)',
          why: 'Sorting ignores that both inputs are already sorted.',
        },
        {
          level: 'better',
          name: 'Recursive merge',
          idea: 'The smaller head comes first; its next is the merge of the rest.',
          code: java`
public ListNode mergeTwoLists(ListNode a, ListNode b) {
    if (a == null) return b;
    if (b == null) return a;
    if (a.val <= b.val) {
        a.next = mergeTwoLists(a.next, b);
        return a;
    }
    b.next = mergeTwoLists(a, b.next);
    return b;
}`,
          tc: 'O(n+m)',
          sc: 'O(n+m) call stack',
          why: 'One call per node.',
        },
        {
          level: 'optimal',
          name: 'Iterative with dummy head',
          idea: 'Keep a tail pointer and always attach the smaller of the two heads.',
          code: java`
public ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;    // attach whatever is left
    return dummy.next;
}`,
          tc: 'O(n+m)',
          sc: 'O(1)',
          why: 'Reuses the existing nodes; no recursion.',
        },
      ],
    },
    {
      id: 'remove-nth-end',
      title: 'Remove Nth Node From End',
      difficulty: 'Medium',
      statement: 'Remove the nth node from the end of the list and return the head.',
      example: '1 → 2 → 3 → 4 → 5, n = 2  →  1 → 2 → 3 → 5',
      approaches: [
        {
          level: 'brute',
          name: 'Store nodes in a list',
          idea: 'Put the nodes in an ArrayList so you can index the one before the target.',
          code: java`
public ListNode removeNthFromEnd(ListNode head, int n) {
    List<ListNode> nodes = new ArrayList<>();
    for (ListNode cur = head; cur != null; cur = cur.next) nodes.add(cur);
    int idx = nodes.size() - n;              // index of the node to delete
    if (idx == 0) return head.next;
    nodes.get(idx - 1).next = nodes.get(idx).next;
    return head;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'One pass, but every node is stored.',
        },
        {
          level: 'better',
          name: 'Two passes (count first)',
          idea: 'Count the length L, then stop at node L - n from a dummy head.',
          code: java`
public ListNode removeNthFromEnd(ListNode head, int n) {
    int len = 0;
    for (ListNode cur = head; cur != null; cur = cur.next) len++;
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;
    for (int i = 0; i < len - n; i++) prev = prev.next;
    prev.next = prev.next.next;
    return dummy.next;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Two passes, constant memory.',
        },
        {
          level: 'optimal',
          name: 'One pass with a gap',
          idea: 'Move fast n + 1 steps ahead of slow. When fast falls off the end, slow is right before the target.',
          code: java`
public ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode fast = dummy, slow = dummy;
    for (int i = 0; i <= n; i++) fast = fast.next;   // gap of n nodes
    while (fast != null) {
        fast = fast.next;
        slow = slow.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'A single traversal.',
        },
      ],
    },
  ],
};

export const stacks: Topic = {
  slug: 'stacks-queues',
  title: 'Stacks & Queues',
  mono: 'St',
  hue: 45,
  short: 'Matching, monotonic stacks and next-greater problems in O(n).',
  viz: 'nge',
  concept: {
    idea:
      'A stack (last in, first out) remembers the most recent unfinished thing: an open bracket, a function call, a bar waiting for a smaller one. A queue (first in, first out) handles things in arrival order, as in BFS. A monotonic stack keeps its elements sorted, so each element finds its next greater or smaller neighbour in amortised O(1).',
    when: [
      'Matching or nesting: brackets, tags, decoding "3[a2[c]]".',
      'Next or previous greater / smaller element.',
      'Areas bounded by the nearest smaller bar (histogram, maximal rectangle).',
      'Evaluating expressions, or undo/back history.',
    ],
    patterns: [
      { name: 'Matching', signal: '"valid", "balanced"', desc: 'Push openers (or the closer you expect), pop and compare on closers.' },
      { name: 'Monotonic stack', signal: '"next greater", "days until warmer"', desc: 'Pop while the top loses to the current element; the popped ones just found their answer.' },
      { name: 'Augmented stack', signal: '"getMin in O(1)"', desc: 'Store extra info with each entry, like the minimum so far.' },
      { name: 'Queue / deque', signal: '"level by level", "window max"', desc: 'ArrayDeque as a queue for BFS, or as a double-ended monotonic queue.' },
    ],
    template: {
      title: 'Monotonic stack: next smaller element to the right',
      code: java`
int[] next = new int[n];
Arrays.fill(next, n);                        // n = "none"
Deque<Integer> st = new ArrayDeque<>();      // indices, values increasing
for (int i = 0; i < n; i++) {
    while (!st.isEmpty() && a[st.peek()] > a[i]) {
        next[st.pop()] = i;                  // a[i] is the first smaller one
    }
    st.push(i);
}`,
    },
    pitfalls: [
      'java.util.Stack is synchronized legacy code. Use ArrayDeque.',
      'ArrayDeque.pop() on an empty deque throws; peek() returns null. Check isEmpty first.',
      'Store indices, not values, when you need distances or widths.',
      'Strict vs non-strict comparison changes how duplicates are handled.',
    ],
    java: [
      'Deque<Integer> st = new ArrayDeque<>(); push / pop / peek work on the front.',
      'Queue<Integer> q = new ArrayDeque<>(); offer / poll / peek. ArrayDeque does not allow null.',
    ],
  },
  problems: [
    {
      id: 'valid-parentheses',
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      statement: 'Given a string of ()[]{} characters, return whether every bracket is closed by the right type in the right order.',
      example: '"([]{})"  →  true,   "(]"  →  false',
      approaches: [
        {
          level: 'brute',
          name: 'Repeatedly delete pairs',
          idea: 'Keep removing "()", "[]" and "{}" until nothing changes. Valid strings vanish.',
          code: java`
public boolean isValid(String s) {
    String prev = "";
    while (!s.equals(prev)) {
        prev = s;
        s = s.replace("()", "").replace("[]", "").replace("{}", "");
    }
    return s.isEmpty();
}`,
          tc: 'O(n²)',
          sc: 'O(n)',
          why: 'Up to n/2 rounds, each rebuilding the string in O(n).',
        },
        {
          level: 'optimal',
          name: 'Stack of expected closers',
          idea: 'On an opener, push the closer you now expect. On a closer, it must match the top.',
          code: java`
public boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.isEmpty() || st.pop() != c) return false;
    }
    return st.isEmpty();
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'One pass; the stack can hold up to n characters.',
        },
      ],
    },
    {
      id: 'next-greater',
      title: 'Next Greater Element',
      difficulty: 'Medium',
      statement: 'For each element, find the first element to its right that is strictly greater, or -1.',
      example: 'a = [4, 5, 2, 10, 8]  →  [5, 10, 10, -1, -1]',
      approaches: [
        {
          level: 'brute',
          name: 'Scan right for each element',
          idea: 'For every i, walk right until something bigger appears.',
          code: java`
public int[] nextGreater(int[] a) {
    int n = a.length;
    int[] res = new int[n];
    for (int i = 0; i < n; i++) {
        res[i] = -1;
        for (int j = i + 1; j < n; j++) {
            if (a[j] > a[i]) { res[i] = a[j]; break; }
        }
    }
    return res;
}`,
          tc: 'O(n²)',
          sc: 'O(1) extra',
          why: 'A decreasing array makes every scan run to the end.',
        },
        {
          level: 'optimal',
          name: 'Monotonic stack from the right',
          idea: 'Go right to left. Pop everything ≤ a[i]: they are hidden behind a[i] for anyone further left. The top is the answer.',
          code: java`
public int[] nextGreater(int[] a) {
    int n = a.length;
    int[] res = new int[n];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && st.peek() <= a[i]) st.pop();
        res[i] = st.isEmpty() ? -1 : st.peek();
        st.push(a[i]);
    }
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Every element is pushed once and popped at most once.',
        },
      ],
    },
    {
      id: 'min-stack',
      title: 'Min Stack',
      difficulty: 'Medium',
      statement: 'Design a stack with push, pop, top and getMin, all in O(1).',
      example: 'push(-2), push(0), push(-3), getMin() → -3, pop(), getMin() → -2',
      approaches: [
        {
          level: 'brute',
          name: 'Scan for the minimum',
          idea: 'A plain list; getMin walks every element.',
          code: java`
class MinStack {
    private final List<Integer> data = new ArrayList<>();
    public void push(int x) { data.add(x); }
    public void pop() { data.remove(data.size() - 1); }
    public int top() { return data.get(data.size() - 1); }
    public int getMin() {
        int min = Integer.MAX_VALUE;
        for (int x : data) min = Math.min(min, x);
        return min;
    }
}`,
          tc: 'getMin O(n), others O(1)',
          sc: 'O(n)',
          why: 'The minimum is recomputed every time.',
        },
        {
          level: 'better',
          name: 'Store the min with each entry',
          idea: 'Each entry remembers the minimum of everything below it, so the top always knows the current min.',
          code: java`
class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();   // {value, min so far}
    public void push(int x) {
        int min = st.isEmpty() ? x : Math.min(x, st.peek()[1]);
        st.push(new int[]{x, min});
    }
    public void pop() { st.pop(); }
    public int top() { return st.peek()[0]; }
    public int getMin() { return st.peek()[1]; }
}`,
          tc: 'O(1) all',
          sc: 'O(2n)',
          why: 'Two ints per entry.',
        },
        {
          level: 'optimal',
          name: 'Second stack of minimums only',
          idea: 'Push onto the min stack only when a value is a new minimum (or equal). Pop from it only when that value leaves.',
          code: java`
class MinStack {
    private final Deque<Integer> st = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();
    public void push(int x) {
        st.push(x);
        if (mins.isEmpty() || x <= mins.peek()) mins.push(x);   // <= keeps duplicate mins
    }
    public void pop() {
        if (st.pop().equals(mins.peek())) mins.pop();
    }
    public int top() { return st.peek(); }
    public int getMin() { return mins.peek(); }
}`,
          tc: 'O(1) all',
          sc: 'O(n) worst, usually far less',
          why: 'The min stack only grows on new minimums.',
        },
      ],
    },
    {
      id: 'largest-rectangle',
      title: 'Largest Rectangle in Histogram',
      difficulty: 'Hard',
      statement: 'Given bar heights of width 1, return the area of the largest rectangle that fits inside the histogram.',
      example: 'heights = [2, 1, 5, 6, 2, 3]  →  10',
      approaches: [
        {
          level: 'brute',
          name: 'Every range, track its minimum',
          idea: 'For each start, extend right while tracking the lowest bar; area = min × width.',
          code: java`
public int largestRectangleArea(int[] h) {
    int best = 0;
    for (int i = 0; i < h.length; i++) {
        int min = Integer.MAX_VALUE;
        for (int j = i; j < h.length; j++) {
            min = Math.min(min, h[j]);
            best = Math.max(best, min * (j - i + 1));
        }
    }
    return best;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'All ranges.',
        },
        {
          level: 'better',
          name: 'Nearest smaller on both sides',
          idea: 'The best rectangle using bar i as its height spans from the nearest shorter bar on the left to the nearest on the right.',
          code: java`
public int largestRectangleArea(int[] h) {
    int n = h.length;
    int[] left = new int[n], right = new int[n];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!st.isEmpty() && h[st.peek()] >= h[i]) st.pop();
        left[i] = st.isEmpty() ? -1 : st.peek();
        st.push(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!st.isEmpty() && h[st.peek()] >= h[i]) st.pop();
        right[i] = st.isEmpty() ? n : st.peek();
        st.push(i);
    }
    int best = 0;
    for (int i = 0; i < n; i++) best = Math.max(best, h[i] * (right[i] - left[i] - 1));
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Two monotonic-stack passes and two arrays.',
        },
        {
          level: 'optimal',
          name: 'One-pass monotonic stack',
          idea: 'When a shorter bar arrives, every taller bar on the stack has found its right boundary. Its left boundary is the next index on the stack.',
          code: java`
public int largestRectangleArea(int[] h) {
    int n = h.length, best = 0;
    Deque<Integer> st = new ArrayDeque<>();        // indices, heights increasing
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];             // a 0 at the end flushes the stack
        while (!st.isEmpty() && h[st.peek()] >= cur) {
            int height = h[st.pop()];
            int left = st.isEmpty() ? -1 : st.peek();
            best = Math.max(best, height * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'A single pass. Each index is pushed and popped once.',
        },
      ],
      takeaway: 'Monotonic stacks answer "how far can this element extend before something smaller stops it".',
    },
  ],
};
