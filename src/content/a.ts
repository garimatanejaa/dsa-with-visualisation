import type { Topic } from '../lib/types';
import { java } from './util';

export const arrays: Topic = {
  slug: 'arrays-hashing',
  title: 'Arrays & Hashing',
  mono: 'Ar',
  hue: 220,
  short: 'Prefix sums, frequency maps, Kadane. The base of almost every interview.',
  viz: 'kadane',
  concept: {
    idea:
      'An array gives O(1) access by index. A HashMap or HashSet gives O(1) average lookup by value. Most array problems are about killing the nested loop: precompute something (a prefix sum, a count, a map of values already seen) so every element is handled once.',
    when: [
      'You need a pair or complement (two sum, target difference): store what you have seen in a HashMap.',
      'Range sums are asked many times: build prefix sums once, answer each in O(1).',
      'Counting, duplicates, anagrams: HashMap or an int[26] for lowercase letters.',
      'Best contiguous subarray (max sum, max product): Kadane-style running state.',
    ],
    patterns: [
      { name: 'Hash lookup', signal: '"find two numbers that…"', desc: 'For each element, ask the map whether its partner was already seen, then add the element.' },
      { name: 'Prefix sum', signal: '"sum of subarray", "equals k"', desc: 'prefix[i] = sum of the first i items. Sum of [l..r] = prefix[r+1] - prefix[l].' },
      { name: 'Frequency count', signal: '"anagram", "most frequent"', desc: 'Count occurrences in a map or fixed array and compare counts instead of strings.' },
      { name: 'Kadane', signal: '"maximum subarray"', desc: 'Keep the best sum ending here. Drop it when it becomes a burden (negative).' },
    ],
    template: {
      title: 'Prefix sum + HashMap (count subarrays with sum k)',
      code: java`
int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);                         // the empty prefix
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        count += seen.getOrDefault(sum - k, 0);  // earlier prefixes that leave exactly k
        seen.merge(sum, 1, Integer::sum);
    }
    return count;
}`,
    },
    pitfalls: [
      'Sums overflow int quickly. Use long when values or lengths are large.',
      'Comparing Integer objects with == only works for -128..127. Use equals() or unbox.',
      'Forgetting the empty prefix (seen.put(0, 1)) misses subarrays that start at index 0.',
      'Modifying a HashMap while iterating over it throws ConcurrentModificationException.',
    ],
    java: [
      'map.getOrDefault(k, 0) and map.merge(k, 1, Integer::sum) keep counting code short.',
      'new int[26] with c - \'a\' is faster than a HashMap for lowercase letters.',
      'Return pairs as new int[]{i, j}. Arrays.fill(arr, -1) to initialise.',
    ],
  },
  problems: [
    {
      id: 'two-sum',
      title: 'Two Sum',
      difficulty: 'Easy',
      statement: 'Given an array nums and an integer target, return the indices of the two numbers that add up to target. Exactly one answer exists.',
      example: 'nums = [2, 7, 11, 15], target = 9  →  [0, 1]',
      approaches: [
        {
          level: 'brute',
          name: 'Check every pair',
          idea: 'Try all i < j and test whether nums[i] + nums[j] hits the target.',
          code: java`
public int[] twoSum(int[] nums, int target) {
    for (int i = 0; i < nums.length; i++) {
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] + nums[j] == target) return new int[]{i, j};
        }
    }
    return new int[]{-1, -1};
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'n(n-1)/2 pairs are checked; no extra memory.',
        },
        {
          level: 'better',
          name: 'Sort indices + two pointers',
          idea: 'Sort indices by value, then move two pointers inward: too small means move left up, too big means move right down.',
          code: java`
public int[] twoSum(int[] nums, int target) {
    int n = nums.length;
    Integer[] idx = new Integer[n];
    for (int i = 0; i < n; i++) idx[i] = i;
    Arrays.sort(idx, (a, b) -> Integer.compare(nums[a], nums[b]));
    int l = 0, r = n - 1;
    while (l < r) {
        int sum = nums[idx[l]] + nums[idx[r]];
        if (sum == target) return new int[]{idx[l], idx[r]};
        if (sum < target) l++;
        else r--;
    }
    return new int[]{-1, -1};
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'Sorting dominates; the two-pointer pass is O(n). The index array costs O(n).',
        },
        {
          level: 'optimal',
          name: 'One-pass HashMap',
          idea: 'For each number, the partner we need is target - x. Ask the map if we already saw it; otherwise remember x.',
          code: java`
public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();   // value -> index
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[]{seen.get(need), i};
        seen.put(nums[i], i);
    }
    return new int[]{-1, -1};
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'One pass with O(1) average map operations. The map may hold every element.',
        },
      ],
      takeaway: 'Trading memory for time with a HashMap is the single most common optimisation in interviews.',
    },
    {
      id: 'max-subarray',
      title: 'Maximum Subarray',
      difficulty: 'Medium',
      statement: 'Find the contiguous subarray with the largest sum and return that sum.',
      example: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]  →  6   (subarray [4, -1, 2, 1])',
      approaches: [
        {
          level: 'brute',
          name: 'All subarrays, sum each',
          idea: 'Pick every start and end, then add up the elements in between.',
          code: java`
public int maxSubArray(int[] nums) {
    int best = Integer.MIN_VALUE;
    for (int i = 0; i < nums.length; i++)
        for (int j = i; j < nums.length; j++) {
            int sum = 0;
            for (int k = i; k <= j; k++) sum += nums[k];
            best = Math.max(best, sum);
        }
    return best;
}`,
          tc: 'O(n³)',
          sc: 'O(1)',
          why: 'O(n²) subarrays, each summed in O(n).',
        },
        {
          level: 'better',
          name: 'Running sum per start',
          idea: 'For a fixed start, extending the end by one only adds one element. Reuse the previous sum.',
          code: java`
public int maxSubArray(int[] nums) {
    int best = Integer.MIN_VALUE;
    for (int i = 0; i < nums.length; i++) {
        int sum = 0;
        for (int j = i; j < nums.length; j++) {
            sum += nums[j];
            best = Math.max(best, sum);
        }
    }
    return best;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'Two nested loops, O(1) work inside.',
        },
        {
          level: 'optimal',
          name: "Kadane's algorithm",
          idea: 'The best subarray ending at i either extends the best one ending at i-1 or starts fresh at i.',
          code: java`
public int maxSubArray(int[] nums) {
    int best = nums[0], cur = 0;
    for (int x : nums) {
        cur = Math.max(x, cur + x);   // extend, or start fresh at x
        best = Math.max(best, cur);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'One pass with two variables.',
        },
      ],
      takeaway: 'A negative running sum can only make what follows worse, so throw it away.',
    },
    {
      id: 'product-except-self',
      title: 'Product of Array Except Self',
      difficulty: 'Medium',
      statement: 'Return an array where answer[i] is the product of every element except nums[i]. Do it without division.',
      example: 'nums = [1, 2, 3, 4]  →  [24, 12, 8, 6]',
      approaches: [
        {
          level: 'brute',
          name: 'Multiply everything else',
          idea: 'For each i, loop over the array and multiply every element except index i.',
          code: java`
public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    for (int i = 0; i < n; i++) {
        int p = 1;
        for (int j = 0; j < n; j++) if (j != i) p *= nums[j];
        res[i] = p;
    }
    return res;
}`,
          tc: 'O(n²)',
          sc: 'O(1) extra',
          why: 'n products of n-1 numbers each.',
        },
        {
          level: 'better',
          name: 'Prefix and suffix arrays',
          idea: 'answer[i] = (product of everything left of i) × (product of everything right of i). Precompute both.',
          code: java`
public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] left = new int[n], right = new int[n], res = new int[n];
    left[0] = 1;
    for (int i = 1; i < n; i++) left[i] = left[i - 1] * nums[i - 1];
    right[n - 1] = 1;
    for (int i = n - 2; i >= 0; i--) right[i] = right[i + 1] * nums[i + 1];
    for (int i = 0; i < n; i++) res[i] = left[i] * right[i];
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Three linear passes, two helper arrays.',
        },
        {
          level: 'optimal',
          name: 'Output array + running suffix',
          idea: 'Store the prefix products directly in the answer, then sweep from the right with one variable for the suffix product.',
          code: java`
public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    res[0] = 1;
    for (int i = 1; i < n; i++) res[i] = res[i - 1] * nums[i - 1];  // prefix products
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        res[i] *= right;          // times product of everything to the right
        right *= nums[i];
    }
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(1) extra',
          why: 'Two passes. The output array does not count as extra space.',
        },
      ],
    },
    {
      id: 'longest-consecutive',
      title: 'Longest Consecutive Sequence',
      difficulty: 'Medium',
      statement: 'Given an unsorted array, return the length of the longest run of consecutive integers (in any order in the array).',
      example: 'nums = [100, 4, 200, 1, 3, 2]  →  4   (1, 2, 3, 4)',
      approaches: [
        {
          level: 'brute',
          name: 'Count up from every number',
          idea: 'From each x, keep searching the array for x+1, x+2, … with a linear scan.',
          code: java`
public int longestConsecutive(int[] nums) {
    int best = 0;
    for (int x : nums) {
        int len = 1;
        while (contains(nums, x + len)) len++;
        best = Math.max(best, len);
    }
    return best;
}
private boolean contains(int[] a, int t) {
    for (int v : a) if (v == t) return true;
    return false;
}`,
          tc: 'O(n³)',
          sc: 'O(1)',
          why: 'For each of n starts, a run of up to n steps, each step a linear search.',
        },
        {
          level: 'better',
          name: 'Sort, then scan',
          idea: 'After sorting, consecutive numbers sit next to each other. Skip duplicates and count runs.',
          code: java`
public int longestConsecutive(int[] nums) {
    if (nums.length == 0) return 0;
    Arrays.sort(nums);
    int best = 1, len = 1;
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] == nums[i - 1]) continue;          // duplicate
        if (nums[i] == nums[i - 1] + 1) len++;
        else len = 1;
        best = Math.max(best, len);
    }
    return best;
}`,
          tc: 'O(n log n)',
          sc: 'O(1) extra (sort in place)',
          why: 'Sorting dominates the single scan.',
        },
        {
          level: 'optimal',
          name: 'HashSet, expand only from run starts',
          idea: 'Put everything in a set. Only start counting at x when x-1 is absent, so every run is walked once.',
          code: java`
public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (set.contains(x - 1)) continue;   // not the start of a run
        int len = 1;
        while (set.contains(x + len)) len++;
        best = Math.max(best, len);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Each number is visited by an inner while loop at most once in total.',
        },
      ],
      takeaway: 'The "only start from the beginning of a run" trick turns a nested loop into amortised O(n).',
    },
  ],
};

export const twoPointers: Topic = {
  slug: 'two-pointers',
  title: 'Two Pointers',
  mono: '2P',
  hue: 190,
  short: 'Converging pointers on sorted data turn O(n²) pair searches into one pass.',
  viz: 'trap',
  concept: {
    idea:
      'Two indices move through the data, either from both ends towards each other or one chasing the other. On sorted input every comparison tells you which pointer to move, so the O(n²) search over pairs becomes a single linear pass.',
    when: [
      'Sorted array and you need a pair or triplet with a target sum.',
      'In-place work: remove duplicates, move zeros, partition around a value.',
      'Palindromes or comparing from both ends.',
      'Merging two sorted sequences.',
    ],
    patterns: [
      { name: 'Opposite ends', signal: 'sorted + "pair with sum"', desc: 'l at 0, r at n-1. Sum too small: l++. Too big: r--.' },
      { name: 'Read / write pointers', signal: '"in place", "remove"', desc: 'A fast pointer reads every element, a slow pointer marks where the next kept element goes.' },
      { name: 'Fix one + two pointers', signal: '"3Sum", "triplets"', desc: 'Loop over the first element, then run opposite-ends on the rest.' },
      { name: 'Greedy shrink', signal: '"container", "trap water"', desc: 'Move the pointer that limits the answer; moving the other one can never help.' },
    ],
    template: {
      title: 'Opposite-ends pair search',
      code: java`
int l = 0, r = a.length - 1;         // a is sorted
while (l < r) {
    int sum = a[l] + a[r];
    if (sum == target) {
        // record (l, r)
        l++;
        r--;
    } else if (sum < target) {
        l++;                         // need a bigger sum
    } else {
        r--;                         // need a smaller sum
    }
}`,
    },
    pitfalls: [
      'Forgetting to sort first. The pointer logic only works on ordered data.',
      'Duplicates in 3Sum: skip equal neighbours or you return repeated triplets.',
      'A branch where neither pointer moves causes an infinite loop.',
      'l < r vs l <= r: decide whether one element on its own is a valid answer.',
    ],
    java: [
      'Arrays.sort(int[]) is an in-place dual-pivot quicksort, O(n log n).',
      'Arrays.asList(a, b, c) makes a quick fixed-size list for a triplet.',
    ],
  },
  problems: [
    {
      id: 'container-water',
      title: 'Container With Most Water',
      difficulty: 'Medium',
      statement: 'Each height[i] is a vertical line. Pick two lines that, with the x-axis, hold the most water. Return that area.',
      example: 'height = [1, 8, 6, 2, 5, 4, 8, 3, 7]  →  49',
      approaches: [
        {
          level: 'brute',
          name: 'Every pair of lines',
          idea: 'Area of (i, j) is min(h[i], h[j]) × (j - i). Try them all.',
          code: java`
public int maxArea(int[] h) {
    int best = 0;
    for (int i = 0; i < h.length; i++)
        for (int j = i + 1; j < h.length; j++)
            best = Math.max(best, Math.min(h[i], h[j]) * (j - i));
    return best;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'All pairs.',
        },
        {
          level: 'optimal',
          name: 'Move the shorter line',
          idea: 'Start widest. The shorter line caps the height, so keeping it while the width shrinks can never beat the current area. Move it.',
          code: java`
public int maxArea(int[] h) {
    int l = 0, r = h.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++;      // the shorter side is the bottleneck
        else r--;
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Each step moves one pointer inward, so at most n steps.',
        },
      ],
    },
    {
      id: '3sum',
      title: '3Sum',
      difficulty: 'Medium',
      statement: 'Return all unique triplets [a, b, c] in the array with a + b + c = 0.',
      example: 'nums = [-1, 0, 1, 2, -1, -4]  →  [[-1, -1, 2], [-1, 0, 1]]',
      approaches: [
        {
          level: 'brute',
          name: 'Three loops + set',
          idea: 'Try every triplet, sort each hit and put it in a set to drop duplicates.',
          code: java`
public List<List<Integer>> threeSum(int[] nums) {
    Set<List<Integer>> set = new HashSet<>();
    int n = nums.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (nums[i] + nums[j] + nums[k] == 0) {
                    List<Integer> t = Arrays.asList(nums[i], nums[j], nums[k]);
                    Collections.sort(t);
                    set.add(t);
                }
    return new ArrayList<>(set);
}`,
          tc: 'O(n³)',
          sc: 'O(k) for k unique triplets',
          why: 'All triplets; the set stores the answers.',
        },
        {
          level: 'better',
          name: 'Fix one, hash for the third',
          idea: 'For each i, run a two-sum with a HashSet over the rest to find the missing third value.',
          code: java`
public List<List<Integer>> threeSum(int[] nums) {
    Set<List<Integer>> set = new HashSet<>();
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        Set<Integer> seen = new HashSet<>();
        for (int j = i + 1; j < n; j++) {
            int third = -(nums[i] + nums[j]);
            if (seen.contains(third)) {
                List<Integer> t = Arrays.asList(nums[i], nums[j], third);
                Collections.sort(t);
                set.add(t);
            }
            seen.add(nums[j]);
        }
    }
    return new ArrayList<>(set);
}`,
          tc: 'O(n²)',
          sc: 'O(n) + answers',
          why: 'Two loops with O(1) set lookups; a fresh set per i.',
        },
        {
          level: 'optimal',
          name: 'Sort + two pointers',
          idea: 'Sort once. Fix nums[i] and find pairs summing to -nums[i] with converging pointers, skipping duplicates as you go.',
          code: java`
public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;  // same anchor as before
        if (nums[i] > 0) break;                         // all remaining are positive
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                l++;
                r--;
                while (l < r && nums[l] == nums[l - 1]) l++;
                while (l < r && nums[r] == nums[r + 1]) r--;
            }
        }
    }
    return res;
}`,
          tc: 'O(n²)',
          sc: 'O(1) extra (ignoring sort and output)',
          why: 'O(n log n) sort plus an O(n) pointer sweep for each of n anchors. No set needed because sorting makes duplicates adjacent.',
        },
      ],
      takeaway: 'Sorting both enables two pointers and makes duplicates easy to skip.',
    },
    {
      id: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      difficulty: 'Hard',
      statement: 'Given bar heights, compute how much water is trapped between them after it rains.',
      example: 'height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]  →  6',
      approaches: [
        {
          level: 'brute',
          name: 'Scan both sides for every bar',
          idea: 'Water above bar i = min(tallest on the left, tallest on the right) - h[i].',
          code: java`
public int trap(int[] h) {
    int n = h.length, water = 0;
    for (int i = 0; i < n; i++) {
        int leftMax = 0, rightMax = 0;
        for (int j = 0; j <= i; j++) leftMax = Math.max(leftMax, h[j]);
        for (int j = i; j < n; j++) rightMax = Math.max(rightMax, h[j]);
        water += Math.min(leftMax, rightMax) - h[i];
    }
    return water;
}`,
          tc: 'O(n²)',
          sc: 'O(1)',
          why: 'Two scans per bar.',
        },
        {
          level: 'better',
          name: 'Prefix max arrays',
          idea: 'Precompute the tallest bar to the left and to the right of every index.',
          code: java`
public int trap(int[] h) {
    int n = h.length;
    if (n == 0) return 0;
    int[] left = new int[n], right = new int[n];
    left[0] = h[0];
    for (int i = 1; i < n; i++) left[i] = Math.max(left[i - 1], h[i]);
    right[n - 1] = h[n - 1];
    for (int i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], h[i]);
    int water = 0;
    for (int i = 0; i < n; i++) water += Math.min(left[i], right[i]) - h[i];
    return water;
}`,
          tc: 'O(n)',
          sc: 'O(n)',
          why: 'Three linear passes, two arrays.',
        },
        {
          level: 'optimal',
          name: 'Two pointers',
          idea: 'If h[l] < h[r], the right side already guarantees a wall at least h[r], so the water at l is decided by leftMax alone. Mirror for the right.',
          code: java`
public int trap(int[] h) {
    int l = 0, r = h.length - 1;
    int leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            leftMax = Math.max(leftMax, h[l]);
            water += leftMax - h[l];
            l++;
        } else {
            rightMax = Math.max(rightMax, h[r]);
            water += rightMax - h[r];
            r--;
        }
    }
    return water;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'One pass; the running maxima replace both arrays.',
        },
      ],
      takeaway: 'Ask which side is the bottleneck. Only that side needs to be known exactly.',
    },
  ],
};

export const slidingWindow: Topic = {
  slug: 'sliding-window',
  title: 'Sliding Window',
  mono: 'Sw',
  hue: 160,
  short: 'Grow and shrink a range instead of recomputing every subarray.',
  viz: 'window',
  concept: {
    idea:
      'A window is a contiguous range [left, right] that slides across an array or string. Instead of recomputing each subarray from scratch, update the window state in O(1) as one element enters on the right and one leaves on the left. Fixed windows move both ends together. Variable windows grow until they break a rule, then shrink until they are valid again.',
    when: [
      'The question says longest, shortest, max or min contiguous subarray or substring.',
      'There is a condition on the window: at most K distinct, no repeats, sum ≥ target.',
      'A fixed size k is given (moving averages, max sum of size k).',
    ],
    patterns: [
      { name: 'Fixed window', signal: '"size k"', desc: 'Add a[i], remove a[i - k]. Record the answer once i ≥ k - 1.' },
      { name: 'Grow and shrink', signal: '"longest … such that"', desc: 'Expand right every step; while the window is invalid, move left.' },
      { name: 'Window + counts', signal: '"anagram", "contains all of"', desc: 'Keep a frequency array and a counter of how many requirements are still missing.' },
      { name: 'Monotonic deque', signal: '"maximum of each window"', desc: 'Keep indices in a deque with decreasing values; the front is the window max.' },
    ],
    template: {
      title: 'Variable-size window',
      code: java`
int left = 0, best = 0;
for (int right = 0; right < n; right++) {
    add(a[right]);                     // expand
    while (windowIsInvalid()) {        // shrink until valid again
        remove(a[left]);
        left++;
    }
    best = Math.max(best, right - left + 1);
}`,
    },
    pitfalls: [
      'Shrinking with if instead of while leaves the window invalid.',
      'Negative numbers break "the sum only grows when I expand". Use prefix sums instead.',
      'Window length is right - left + 1, not right - left.',
    ],
    java: [
      'int[128] covers ASCII characters, int[26] covers lowercase letters.',
      'Deque<Integer> dq = new ArrayDeque<>() with peekFirst / pollLast for monotonic windows.',
    ],
  },
  problems: [
    {
      id: 'max-sum-k',
      title: 'Maximum Sum Subarray of Size K',
      difficulty: 'Easy',
      statement: 'Return the largest sum of any contiguous subarray of exactly k elements.',
      example: 'a = [2, 1, 5, 1, 3, 2], k = 3  →  9   ([5, 1, 3])',
      approaches: [
        {
          level: 'brute',
          name: 'Sum every window',
          idea: 'For each start, add up the next k elements.',
          code: java`
public int maxSumK(int[] a, int k) {
    int best = Integer.MIN_VALUE;
    for (int i = 0; i + k <= a.length; i++) {
        int sum = 0;
        for (int j = i; j < i + k; j++) sum += a[j];
        best = Math.max(best, sum);
    }
    return best;
}`,
          tc: 'O(n·k)',
          sc: 'O(1)',
          why: 'n - k + 1 windows, k additions each.',
        },
        {
          level: 'optimal',
          name: 'Slide: one in, one out',
          idea: 'Neighbouring windows share k - 1 elements. Add the new one and subtract the one that left.',
          code: java`
public int maxSumK(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        best = Math.max(best, sum);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Every element enters once and leaves once.',
        },
      ],
    },
    {
      id: 'longest-substring',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      statement: 'Return the length of the longest substring with all distinct characters.',
      example: 's = "abcabcbb"  →  3   ("abc")',
      approaches: [
        {
          level: 'brute',
          name: 'Expand from every start',
          idea: 'From each start, extend until a character repeats, using a fresh set.',
          code: java`
public int lengthOfLongestSubstring(String s) {
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        Set<Character> seen = new HashSet<>();
        for (int j = i; j < s.length(); j++) {
            if (!seen.add(s.charAt(j))) break;   // repeat found
            best = Math.max(best, j - i + 1);
        }
    }
    return best;
}`,
          tc: 'O(n²)',
          sc: 'O(min(n, alphabet))',
          why: 'Up to n extensions for each of n starts.',
        },
        {
          level: 'better',
          name: 'Window + HashSet',
          idea: 'Keep one window. On a repeat, remove characters from the left until the old copy is gone.',
          code: java`
public int lengthOfLongestSubstring(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        while (window.contains(c)) {
            window.remove(s.charAt(left));
            left++;
        }
        window.add(c);
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(min(n, alphabet))',
          why: 'Each character is added once and removed at most once, so at most 2n steps.',
        },
        {
          level: 'optimal',
          name: 'Window + last index (jump)',
          idea: 'Remember where each character was last seen. On a repeat, jump left straight past it instead of stepping.',
          code: java`
public int lengthOfLongestSubstring(String s) {
    int[] last = new int[128];          // last index + 1 of each ASCII char
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        left = Math.max(left, last[c]);  // jump past the previous copy
        last[c] = right + 1;
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
          tc: 'O(n)',
          sc: 'O(1) (fixed 128 array)',
          why: 'Exactly one step per character and a fixed-size array instead of a set.',
        },
      ],
      takeaway: 'Use Math.max(left, …) so left never moves backwards when an old copy is outside the window.',
    },
    {
      id: 'min-window',
      title: 'Minimum Window Substring',
      difficulty: 'Hard',
      statement: 'Return the shortest substring of s that contains every character of t (with multiplicity), or "" if none.',
      example: 's = "ADOBECODEBANC", t = "ABC"  →  "BANC"',
      approaches: [
        {
          level: 'brute',
          name: 'Every start, extend until covered',
          idea: 'For each start, grow the end and check whether the counts cover t.',
          code: java`
public String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    String best = "";
    for (int i = 0; i < s.length(); i++) {
        int[] have = new int[128];
        for (int j = i; j < s.length(); j++) {
            have[s.charAt(j)]++;
            if (covers(have, need)) {
                if (best.isEmpty() || j - i + 1 < best.length()) best = s.substring(i, j + 1);
                break;   // a longer window from i cannot be shorter
            }
        }
    }
    return best;
}
private boolean covers(int[] have, int[] need) {
    for (int c = 0; c < 128; c++) if (have[c] < need[c]) return false;
    return true;
}`,
          tc: 'O(n² · 128)',
          sc: 'O(1)',
          why: 'O(n²) windows, each check scans the 128-slot alphabet.',
        },
        {
          level: 'optimal',
          name: 'Grow and shrink with a missing counter',
          idea: 'Grow right until nothing is missing, then shrink left as far as the window stays valid, recording the best.',
          code: java`
public String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int missing = t.length(), left = 0, bestL = 0, bestLen = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        if (need[s.charAt(right)]-- > 0) missing--;   // a useful char came in
        while (missing == 0) {                         // valid: try to shrink
            if (right - left + 1 < bestLen) {
                bestLen = right - left + 1;
                bestL = left;
            }
            if (++need[s.charAt(left)] > 0) missing++; // a needed char went out
            left++;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`,
          tc: 'O(n + m)',
          sc: 'O(1)',
          why: 'Both pointers only move forward. need[] goes negative for surplus characters, so one counter tracks validity.',
        },
      ],
    },
    {
      id: 'sliding-max',
      title: 'Sliding Window Maximum',
      difficulty: 'Hard',
      statement: 'Return the maximum of every window of size k as it slides from left to right.',
      example: 'a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3  →  [3, 3, 5, 5, 6, 7]',
      approaches: [
        {
          level: 'brute',
          name: 'Scan each window',
          idea: 'Find the max of every window directly.',
          code: java`
public int[] maxSlidingWindow(int[] a, int k) {
    int n = a.length;
    int[] res = new int[n - k + 1];
    for (int i = 0; i + k <= n; i++) {
        int max = Integer.MIN_VALUE;
        for (int j = i; j < i + k; j++) max = Math.max(max, a[j]);
        res[i] = max;
    }
    return res;
}`,
          tc: 'O(n·k)',
          sc: 'O(1) extra',
          why: 'k comparisons per window.',
        },
        {
          level: 'better',
          name: 'Max-heap with lazy deletion',
          idea: 'Push {value, index}. Before reading the top, pop entries whose index has left the window.',
          code: java`
public int[] maxSlidingWindow(int[] a, int k) {
    int n = a.length;
    int[] res = new int[n - k + 1];
    PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> Integer.compare(y[0], x[0]));
    for (int i = 0; i < n; i++) {
        pq.offer(new int[]{a[i], i});
        while (pq.peek()[1] <= i - k) pq.poll();   // top is outside the window
        if (i >= k - 1) res[i - k + 1] = pq.peek()[0];
    }
    return res;
}`,
          tc: 'O(n log n)',
          sc: 'O(n)',
          why: 'Each element is pushed and popped once at O(log n).',
        },
        {
          level: 'optimal',
          name: 'Monotonic deque',
          idea: 'Keep indices whose values decrease. A new bigger value makes every smaller one behind it useless forever.',
          code: java`
public int[] maxSlidingWindow(int[] a, int k) {
    int n = a.length;
    int[] res = new int[n - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();      // indices, values decreasing
    for (int i = 0; i < n; i++) {
        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();    // left the window
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast(); // can never be max
        dq.offerLast(i);
        if (i >= k - 1) res[i - k + 1] = a[dq.peekFirst()];
    }
    return res;
}`,
          tc: 'O(n)',
          sc: 'O(k)',
          why: 'Every index enters and leaves the deque at most once.',
        },
      ],
    },
  ],
};

export const binarySearch: Topic = {
  slug: 'binary-search',
  title: 'Binary Search',
  mono: 'Bs',
  hue: 265,
  short: 'Halve the search space each step, on arrays or on the answer itself.',
  viz: 'binary',
  concept: {
    idea:
      'If you can ask a yes/no question that is false for a prefix of the space and true for the rest (a monotonic predicate), binary search finds the boundary in O(log n). That works on sorted arrays, on rotated arrays, and even on the answer itself: the smallest speed, capacity or time that works.',
    when: [
      'The input is sorted, or sorted in pieces (rotated).',
      'You need the first or last position of something.',
      '"Minimum X such that …" or "maximise the minimum": search over possible answers.',
      'The answer range is huge (up to 10⁹) and checking one candidate is cheap.',
    ],
    patterns: [
      { name: 'Exact match', signal: '"find target"', desc: 'Classic lo/hi/mid. Return when a[mid] equals the target.' },
      { name: 'Lower / upper bound', signal: '"first", "last", "insert position"', desc: 'When mid works, record it and keep searching one side.' },
      { name: 'Rotated array', signal: '"rotated sorted"', desc: 'One half around mid is always sorted. Check whether the target lies in it.' },
      { name: 'Search on the answer', signal: '"minimum speed / capacity / days"', desc: 'Binary search the answer value; a helper checks whether a candidate is feasible.' },
    ],
    template: {
      title: 'First index where ok(i) is true',
      code: java`
int lo = 0, hi = n - 1, ans = n;      // ans = n means "never true"
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;     // avoids (lo + hi) overflow
    if (ok(mid)) {
        ans = mid;                    // candidate; look for an earlier one
        hi = mid - 1;
    } else {
        lo = mid + 1;
    }
}
return ans;`,
    },
    pitfalls: [
      '(lo + hi) / 2 overflows for large indices. Use lo + (hi - lo) / 2.',
      'Setting lo = mid (instead of mid + 1) can loop forever.',
      'Mixing loop styles: lo <= hi with hi = mid - 1, or lo < hi with hi = mid. Pick one and stay consistent.',
      'Not checking that the predicate is really monotonic.',
    ],
    java: [
      'Arrays.binarySearch returns -(insertionPoint) - 1 when the key is missing.',
      'TreeMap / TreeSet give floor, ceiling, lower and higher in O(log n).',
    ],
  },
  problems: [
    {
      id: 'first-last-position',
      title: 'First and Last Position of Element',
      difficulty: 'Medium',
      statement: 'In a sorted array, return the first and last index of target, or [-1, -1].',
      example: 'nums = [5, 7, 7, 8, 8, 10], target = 8  →  [3, 4]',
      approaches: [
        {
          level: 'brute',
          name: 'Linear scan',
          idea: 'Walk the array and remember the first and last match.',
          code: java`
public int[] searchRange(int[] a, int t) {
    int first = -1, last = -1;
    for (int i = 0; i < a.length; i++) {
        if (a[i] == t) {
            if (first == -1) first = i;
            last = i;
        }
    }
    return new int[]{first, last};
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Ignores the fact that the array is sorted.',
        },
        {
          level: 'better',
          name: 'Find one, then expand',
          idea: 'Binary search any occurrence, then walk outward while the neighbours match.',
          code: java`
public int[] searchRange(int[] a, int t) {
    int idx = Arrays.binarySearch(a, t);
    if (idx < 0) return new int[]{-1, -1};
    int l = idx, r = idx;
    while (l > 0 && a[l - 1] == t) l--;
    while (r < a.length - 1 && a[r + 1] == t) r++;
    return new int[]{l, r};
}`,
          tc: 'O(log n + k)',
          sc: 'O(1)',
          why: 'k is the number of copies. If the whole array is the target, this degrades to O(n).',
        },
        {
          level: 'optimal',
          name: 'Two boundary searches',
          idea: 'Run binary search twice: once pushing left on a match (first), once pushing right (last).',
          code: java`
public int[] searchRange(int[] a, int t) {
    int first = bound(a, t, true);
    if (first == -1) return new int[]{-1, -1};
    return new int[]{first, bound(a, t, false)};
}
private int bound(int[] a, int t, boolean leftmost) {
    int lo = 0, hi = a.length - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) {
            ans = mid;
            if (leftmost) hi = mid - 1;   // keep looking left
            else lo = mid + 1;            // keep looking right
        } else if (a[mid] < t) lo = mid + 1;
        else hi = mid - 1;
    }
    return ans;
}`,
          tc: 'O(log n)',
          sc: 'O(1)',
          why: 'Two independent binary searches.',
        },
      ],
    },
    {
      id: 'rotated-search',
      title: 'Search in Rotated Sorted Array',
      difficulty: 'Medium',
      statement: 'A sorted array of distinct values was rotated at an unknown pivot. Return the index of target or -1, in O(log n).',
      example: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0  →  4',
      approaches: [
        {
          level: 'brute',
          name: 'Linear scan',
          idea: 'Check every element.',
          code: java`
public int search(int[] a, int t) {
    for (int i = 0; i < a.length; i++) if (a[i] == t) return i;
    return -1;
}`,
          tc: 'O(n)',
          sc: 'O(1)',
          why: 'Looks at every element in the worst case.',
        },
        {
          level: 'better',
          name: 'Find the pivot, then search one half',
          idea: 'First binary search for the minimum (the rotation point). The array is two sorted halves; search each.',
          code: java`
public int search(int[] a, int t) {
    int n = a.length, lo = 0, hi = n - 1;
    while (lo < hi) {                      // index of the minimum
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;
        else hi = mid;
    }
    int pivot = lo;
    int res = bs(a, 0, pivot - 1, t);
    return res != -1 ? res : bs(a, pivot, n - 1, t);
}
private int bs(int[] a, int lo, int hi, int t) {
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[mid] < t) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
          tc: 'O(log n)',
          sc: 'O(1)',
          why: 'Up to three binary searches. Correct, just more code and passes.',
        },
        {
          level: 'optimal',
          name: 'One pass: which half is sorted?',
          idea: 'Around any mid, one half is sorted. If the target fits inside the sorted half, go there; otherwise go to the other half.',
          code: java`
public int search(int[] a, int t) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == t) return mid;
        if (a[lo] <= a[mid]) {                     // left half is sorted
            if (a[lo] <= t && t < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                   // right half is sorted
            if (a[mid] < t && t <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
          tc: 'O(log n)',
          sc: 'O(1)',
          why: 'A single binary search; every step still halves the range.',
        },
      ],
    },
    {
      id: 'koko-bananas',
      title: 'Koko Eating Bananas',
      difficulty: 'Medium',
      statement: 'Koko eats at k bananas per hour, one pile per hour at most. Find the minimum k that finishes all piles within h hours.',
      example: 'piles = [3, 6, 7, 11], h = 8  →  4',
      approaches: [
        {
          level: 'brute',
          name: 'Try every speed',
          idea: 'Speeds from 1 up to the largest pile. Return the first that fits in h hours.',
          code: java`
public int minEatingSpeed(int[] piles, int h) {
    int max = Arrays.stream(piles).max().getAsInt();
    for (int k = 1; k <= max; k++) {
        if (hours(piles, k) <= h) return k;
    }
    return max;
}
private long hours(int[] piles, int k) {
    long total = 0;
    for (int p : piles) total += (p + (long) k - 1) / k;   // ceil(p / k)
    return total;
}`,
          tc: 'O(n · max)',
          sc: 'O(1)',
          why: 'Up to max(piles) candidate speeds, each checked in O(n).',
        },
        {
          level: 'optimal',
          name: 'Binary search on the answer',
          idea: 'If speed k works, every faster speed works too. That monotonic yes/no lets us binary search k.',
          code: java`
public int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = Arrays.stream(piles).max().getAsInt(), ans = hi;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (hours(piles, mid) <= h) {
            ans = mid;        // fast enough, try slower
            hi = mid - 1;
        } else {
            lo = mid + 1;     // too slow
        }
    }
    return ans;
}
private long hours(int[] piles, int k) {
    long total = 0;
    for (int p : piles) total += (p + (long) k - 1) / k;
    return total;
}`,
          tc: 'O(n log max)',
          sc: 'O(1)',
          why: 'log(max) candidate checks, each O(n).',
        },
      ],
      takeaway: 'Whenever the answer is a number and "bigger is always fine", binary search the answer.',
    },
  ],
};
