import type { PracticeItem } from './types';

/**
 * Striver's A2Z DSA sheet (takeUforward). The official sheet lists problems only after a sign-in,
 * so titles and LeetCode links were read on 2026-12-17 from the public copy at
 * shivanshumishra23.github.io/Striver-A2Z-Sheet-with-GFG-links, which covers steps 1 to 6.2.
 * Theory-only items (input/output, loops, patterns, intro to linked lists) are left out.
 * Format: "# Step" lines, then "slug|Title|LeetCode slug or -|difficulty|topic|tags|our own summary".
 * Items with no LeetCode link point at the sheet itself.
 */
const RAW = `
# 1. Basics: maths
count-digits|Count Digits|-|Easy|arrays-hashing|math|Count the digits of a number by dividing by 10, or with log10.
reverse-integer|Reverse a Number|reverse-integer|Medium|arrays-hashing|math,overflow|Reverse the digits of an int, returning 0 if the result overflows.
palindrome-number|Check Palindrome Number|palindrome-number|Easy|arrays-hashing|math|Is a number the same read forwards and backwards?
gcd|GCD or HCF|-|Easy|arrays-hashing|math,euclid|Greatest common divisor with Euclid’s algorithm, and LCM from it.
armstrong-number|Armstrong Number|-|Easy|arrays-hashing|math|Does a number equal the sum of its digits each raised to the digit count?
all-divisors|Print all Divisors|-|Easy|arrays-hashing|math,sqrt|List every divisor of n in O(√n) by pairing d with n/d.
check-prime|Check for Prime|-|Easy|arrays-hashing|math,sqrt|Decide if n is prime by trying divisors up to √n.
# 1. Basics: recursion
print-n-times|Print Name N Times|-|Easy|recursion-backtracking|recursion|Warm-up recursion: repeat an action n times without a loop.
print-1-to-n|Print 1 to N|-|Easy|recursion-backtracking|recursion|Print 1..n with recursion, printing after or before the call.
print-n-to-1|Print N to 1|-|Easy|recursion-backtracking|recursion|Print n..1 with recursion, and see how call order flips output order.
sum-first-n|Sum of First N Numbers|-|Easy|recursion-backtracking|recursion,math|Sum 1..n recursively, then by formula.
factorial|Factorial of N|-|Easy|recursion-backtracking|recursion|Compute n! recursively and iteratively.
reverse-array|Reverse an Array|-|Easy|recursion-backtracking|recursion,two-pointers|Reverse an array in place with two pointers, written recursively.
valid-palindrome|Valid Palindrome|valid-palindrome|Easy|two-pointers|two-pointers,strings|Is a string a palindrome after keeping only letters and digits and ignoring case?
fibonacci-number|Fibonacci Number|fibonacci-number|Easy|recursion-backtracking|recursion,dp|n-th Fibonacci: plain recursion, memo, then two variables.
# 1. Basics: hashing
count-frequencies|Count Frequencies of Array Elements|-|Easy|arrays-hashing|hashing|Count how often each value appears using a hash map.
highest-lowest-frequency|Highest and Lowest Frequency Element|-|Easy|arrays-hashing|hashing|Find the most and least frequent values in an array.
# 2. Sorting
selection-sort|Selection Sort|-|Easy|sorting|sorting|Pick the minimum of the unsorted part and swap it to the front.
bubble-sort|Bubble Sort|-|Easy|sorting|sorting|Swap neighbours until the largest value bubbles to the end, with an early exit.
insertion-sort|Insertion Sort|-|Easy|sorting|sorting|Insert each value into its place in the sorted prefix.
merge-sort|Merge Sort|-|Medium|sorting|sorting,divide-and-conquer|Sort halves recursively and merge them in O(n log n).
recursive-bubble-sort|Recursive Bubble Sort|-|Easy|sorting|sorting,recursion|Bubble sort where each pass is one recursive call.
recursive-insertion-sort|Recursive Insertion Sort|-|Easy|sorting|sorting,recursion|Insertion sort written as recursion on the prefix length.
quick-sort|Quick Sort|-|Medium|sorting|sorting,divide-and-conquer|Partition around a pivot, then sort both sides.
# 3. Arrays: easy
largest-element|Largest Element in an Array|-|Easy|arrays-hashing|arrays|One pass keeping the largest value seen so far.
second-largest|Second Largest Element|-|Easy|arrays-hashing|arrays|Largest and second largest distinct values in one pass, without sorting.
array-sorted-rotated|Check if Array Is Sorted and Rotated|check-if-array-is-sorted-and-rotated|Easy|arrays-hashing|arrays|Count descents around the circle: at most one means sorted and rotated.
remove-duplicates-sorted|Remove Duplicates from Sorted Array|remove-duplicates-from-sorted-array|Easy|two-pointers|two-pointers|Keep one copy of each value in place and return the new length.
left-rotate-one|Left Rotate an Array by One|-|Easy|arrays-hashing|arrays|Shift every value one place left, moving the first to the end.
rotate-array|Rotate Array by K Places|rotate-array|Medium|arrays-hashing|arrays,reversal|Rotate by k in place using three reversals.
move-zeroes|Move Zeroes to End|move-zeroes|Easy|two-pointers|two-pointers|Move zeros to the end while keeping the other values in order.
linear-search|Linear Search|-|Easy|arrays-hashing|arrays|Return the first index holding a target, or -1.
union-sorted|Union and Intersection of Two Sorted Arrays|-|Easy|two-pointers|two-pointers,merge|Merge two sorted arrays into their distinct union and their intersection.
missing-number|Missing Number|missing-number|Easy|arrays-hashing|math,xor|Find the one value missing from 0..n with a sum or XOR.
max-consecutive-ones|Max Consecutive Ones|max-consecutive-ones|Easy|arrays-hashing|arrays|Longest run of 1s in a binary array.
single-number|Single Number|single-number|Easy|arrays-hashing|xor|Every value appears twice except one: XOR everything.
longest-subarray-sum-k-pos|Longest Subarray with Sum K (positives)|-|Medium|sliding-window|sliding-window|Longest subarray summing to k when all values are positive.
longest-subarray-sum-k|Longest Subarray with Sum K (any sign)|-|Medium|arrays-hashing|prefix-sum,hashing|Same question with negatives allowed: first index of each prefix sum.
# 3. Arrays: medium
two-sum|Two Sum|two-sum|Easy|arrays-hashing|hashing|Find two indices whose values add up to a target.
sort-colors|Sort 0s, 1s and 2s|sort-colors|Medium|two-pointers|dutch-flag|Sort an array of 0, 1 and 2 in one pass with three pointers.
majority-element|Majority Element (more than n/2)|majority-element|Easy|arrays-hashing|voting|Find the value appearing more than n/2 times with Boyer–Moore voting.
maximum-subarray|Maximum Subarray Sum (Kadane)|maximum-subarray|Medium|dynamic-programming|kadane|Largest sum of a non-empty contiguous subarray.
print-max-subarray|Print the Maximum Sum Subarray|-|Medium|dynamic-programming|kadane|Kadane’s algorithm that also returns where the best subarray starts and ends.
stock-buy-sell|Best Time to Buy and Sell Stock|best-time-to-buy-and-sell-stock|Easy|arrays-hashing|prefix-min|Best profit from one buy then one later sell.
rearrange-by-sign|Rearrange Array Elements by Sign|rearrange-array-elements-by-sign|Medium|two-pointers|arrays|Alternate positives and negatives, keeping each group’s order.
next-permutation|Next Permutation|next-permutation|Medium|arrays-hashing|permutations|Rearrange to the next larger order, or the smallest if none.
leaders|Leaders in an Array|-|Easy|arrays-hashing|suffix-max|Values strictly greater than everything to their right.
longest-consecutive|Longest Consecutive Sequence|longest-consecutive-sequence|Medium|arrays-hashing|hashing|Longest run of consecutive integers, in O(n) with a set.
set-matrix-zeroes|Set Matrix Zeroes|set-matrix-zeroes|Medium|arrays-hashing|matrix|Zero every row and column that holds a zero, with O(1) extra space.
rotate-image|Rotate Matrix by 90 Degrees|rotate-image|Medium|arrays-hashing|matrix|Rotate a square matrix clockwise in place: transpose, then reverse rows.
spiral-matrix|Spiral Matrix|spiral-matrix|Medium|arrays-hashing|matrix|Read a matrix in spiral order with four shrinking bounds.
subarray-sum-k|Count Subarrays with Sum K|subarray-sum-equals-k|Medium|arrays-hashing|prefix-sum,hashing|Count subarrays that sum to k with a map of prefix sums.
# 3. Arrays: hard
pascals-triangle|Pascal’s Triangle|pascals-triangle|Easy|dynamic-programming|math,combinatorics|Build the first n rows of Pascal’s triangle.
majority-element-ii|Majority Element (more than n/3)|majority-element-ii|Medium|arrays-hashing|voting|All values appearing more than n/3 times, with two-candidate voting.
three-sum|3Sum|3sum|Medium|two-pointers|two-pointers,sorting|All distinct triplets summing to zero.
four-sum|4Sum|4sum|Medium|two-pointers|two-pointers,sorting|All distinct quadruplets summing to a target.
subarray-xor-k|Count Subarrays with XOR K|-|Medium|arrays-hashing|prefix-xor,hashing|Count subarrays whose XOR equals k with prefix XORs in a map.
merge-intervals|Merge Overlapping Intervals|merge-intervals|Medium|sorting|intervals,sorting|Merge every overlapping pair of intervals.
merge-sorted-arrays|Merge Two Sorted Arrays without Extra Space|merge-sorted-array|Easy|two-pointers|two-pointers|Merge two sorted arrays in place by filling from the back.
repeat-and-missing|Find the Repeating and Missing Numbers|-|Medium|arrays-hashing|math,xor|In 1..n one value repeats and one is missing: find both.
count-inversions|Count Inversions|-|Hard|sorting|merge-sort|Count pairs i < j with a[i] > a[j] during merge sort.
reverse-pairs|Reverse Pairs|reverse-pairs|Hard|sorting|merge-sort|Count pairs i < j with a[i] > 2·a[j] using merge sort.
maximum-product-subarray|Maximum Product Subarray|maximum-product-subarray|Medium|dynamic-programming|kadane|Largest product of a contiguous subarray, tracking max and min.
# 4. Binary search: 1D arrays
binary-search|Binary Search|binary-search|Easy|binary-search|binary-search|Find a target in a sorted array in O(log n).
lower-bound|Implement Lower Bound|-|Easy|binary-search|binary-search|First index whose value is at least x.
upper-bound|Implement Upper Bound|-|Easy|binary-search|binary-search|First index whose value is greater than x.
search-insert|Search Insert Position|search-insert-position|Easy|binary-search|binary-search|Index of a target, or where it would be inserted.
floor-ceil|Floor and Ceil in a Sorted Array|-|Easy|binary-search|binary-search|Largest value at most x and smallest value at least x.
first-last-position|First and Last Position of an Element|find-first-and-last-position-of-element-in-sorted-array|Medium|binary-search|binary-search|First and last index of a target with two binary searches.
count-occurrences|Count Occurrences in a Sorted Array|-|Easy|binary-search|binary-search|How many times x appears: last index minus first index plus one.
search-rotated|Search in Rotated Sorted Array|search-in-rotated-sorted-array|Medium|binary-search|binary-search|Find a target in a rotated array of distinct values.
search-rotated-ii|Search in Rotated Sorted Array II|search-in-rotated-sorted-array-ii|Medium|binary-search|binary-search|Same search when duplicates are allowed.
min-rotated|Find Minimum in Rotated Sorted Array|find-minimum-in-rotated-sorted-array|Medium|binary-search|binary-search|Smallest value of a rotated sorted array.
rotation-count|How Many Times Was the Array Rotated|-|Easy|binary-search|binary-search|The rotation count equals the index of the minimum.
single-element-sorted|Single Element in a Sorted Array|single-element-in-a-sorted-array|Medium|binary-search|binary-search|Every value appears twice but one: find it with index parity.
find-peak|Find Peak Element|find-peak-element|Medium|binary-search|binary-search|Any index greater than both neighbours, in O(log n).
# 4. Binary search: 2D arrays
row-max-ones|Row with the Most 1s|-|Easy|binary-search|binary-search,matrix|In a matrix of sorted 0/1 rows, the row with the most 1s.
search-2d-matrix|Search a 2D Matrix|search-a-2d-matrix|Medium|binary-search|binary-search,matrix|Search a matrix whose rows read as one sorted list.
find-peak-2d|Find a Peak Element II|find-a-peak-element-ii|Medium|binary-search|binary-search,matrix|A cell larger than its four neighbours, by binary search on columns.
matrix-median|Median of a Row-wise Sorted Matrix|-|Hard|binary-search|binary-search,matrix|Median of all values when each row is sorted, by searching on the answer.
# 4. Binary search on answers
sqrt|Square Root of a Number|-|Easy|binary-search|binary-search|Floor of √n by binary search on the answer.
nth-root|Nth Root of a Number|-|Medium|binary-search|binary-search|Integer m-th root of n, or -1 if there is none.
koko-bananas|Koko Eating Bananas|koko-eating-bananas|Medium|binary-search|binary-search-answer|Slowest eating speed that finishes all piles in h hours.
bouquets|Minimum Days to Make M Bouquets|minimum-number-of-days-to-make-m-bouquets|Medium|binary-search|binary-search-answer|First day on which m bouquets of k adjacent bloomed flowers exist.
smallest-divisor|Smallest Divisor Given a Threshold|find-the-smallest-divisor-given-a-threshold|Medium|binary-search|binary-search-answer|Smallest divisor keeping the sum of rounded-up quotients within a limit.
ship-capacity|Capacity to Ship Packages within D Days|capacity-to-ship-packages-within-d-days|Medium|binary-search|binary-search-answer|Smallest ship capacity that moves all packages in order within d days.
kth-missing-positive|Kth Missing Positive Number|kth-missing-positive-number|Easy|binary-search|binary-search|The k-th positive integer absent from a sorted array.
aggressive-cows|Aggressive Cows|-|Hard|binary-search|binary-search-answer|Place cows in stalls to make the smallest gap as large as possible.
book-allocation|Book Allocation|-|Hard|binary-search|binary-search-answer|Split books among students in order, minimising the most pages anyone gets.
split-array-largest-sum|Split Array Largest Sum|split-array-largest-sum|Hard|binary-search|binary-search-answer|Split into k parts minimising the largest part sum.
gas-station|Minimise Max Distance to Gas Station|minimize-max-distance-to-gas-station|Hard|binary-search|binary-search-answer|Add k stations to make the largest gap as small as possible.
median-two-sorted|Median of Two Sorted Arrays|median-of-two-sorted-arrays|Hard|binary-search|binary-search|Median of two sorted arrays in O(log(min(n, m))) with a partition.
kth-two-sorted|Kth Element of Two Sorted Arrays|-|Medium|binary-search|binary-search|The k-th smallest value across two sorted arrays.
# 5. Strings: basic
remove-outer-parentheses|Remove Outermost Parentheses|remove-outermost-parentheses|Easy|stacks-queues|strings,depth|Drop the outer pair of every primitive balanced group.
reverse-words|Reverse Words in a String|reverse-words-in-a-string|Medium|two-pointers|strings|Reverse the word order, trimming extra spaces.
largest-odd-number|Largest Odd Number in String|largest-odd-number-in-string|Easy|arrays-hashing|strings|Longest prefix of a digit string that ends in an odd digit.
longest-common-prefix|Longest Common Prefix|longest-common-prefix|Easy|arrays-hashing|strings|Longest prefix shared by every string in a list.
isomorphic-strings|Isomorphic Strings|isomorphic-strings|Easy|arrays-hashing|hashing,strings|Can one string map to the other with a one-to-one letter mapping?
rotate-string|Rotate String|rotate-string|Easy|arrays-hashing|strings|Is one string a rotation of the other? Check inside s + s.
valid-anagram|Valid Anagram|valid-anagram|Easy|arrays-hashing|hashing,strings|Do two strings use exactly the same letters?
# 5. Strings: medium
frequency-sort|Sort Characters by Frequency|sort-characters-by-frequency|Medium|sorting|bucket-sort,strings|Reorder characters so the most frequent come first.
nesting-depth|Maximum Nesting Depth of Parentheses|maximum-nesting-depth-of-the-parentheses|Easy|stacks-queues|strings,depth|Deepest level of open parentheses at any point.
roman-to-integer|Roman to Integer|roman-to-integer|Easy|arrays-hashing|strings|Convert a Roman numeral, subtracting when a smaller symbol comes first.
atoi|String to Integer (atoi)|string-to-integer-atoi|Medium|arrays-hashing|strings,overflow|Parse an integer from text with sign, stray characters and clamping.
count-k-distinct|Count Substrings with Exactly K Distinct Characters|-|Medium|sliding-window|sliding-window|Substrings with exactly k distinct letters = atMost(k) − atMost(k−1).
longest-palindromic-substring|Longest Palindromic Substring|longest-palindromic-substring|Medium|two-pointers|expand-around-center|Longest palindrome inside a string by expanding around each centre.
sum-of-beauty|Sum of Beauty of All Substrings|sum-of-beauty-of-all-substrings|Medium|arrays-hashing|strings,counting|Sum of (most − least frequent letter count) over all substrings.
# 6. Linked list: basics
delete-node|Delete Node in a Linked List|delete-node-in-a-linked-list|Medium|linked-list|linked-list|Delete a node given only that node: copy the next value and skip it.
insert-node-ll|Insert a Node in a Linked List|-|Easy|linked-list|linked-list|Insert at the head, the tail or before a given position.
ll-length-search|Length of a Linked List and Search|-|Easy|linked-list|linked-list|Walk the list to count nodes or find a value.
dll-insert-delete|Insert and Delete in a Doubly Linked List|-|Easy|linked-list|linked-list|Fix both prev and next pointers when inserting or deleting.
reverse-dll|Reverse a Doubly Linked List|-|Easy|linked-list|linked-list|Swap prev and next on every node, then return the old tail.
`;

const HOME = 'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet';

export const STRIVER: PracticeItem[] = (() => {
  const out: PracticeItem[] = [];
  let group = '';
  for (const raw of RAW.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('# ')) { group = line.slice(2); continue; }
    const [slug, title, lc, diff, topic, tags, summary] = line.split('|');
    out.push({
      id: `a2z-${slug}`,
      title,
      url: lc === '-' ? `${HOME}#${slug}` : `https://leetcode.com/problems/${lc}/`,
      platform: lc === '-' ? 'Other' : 'LeetCode',
      sources: ['striver'],
      group,
      diff: diff as PracticeItem['diff'],
      topic,
      tags: tags.split(','),
      summary,
    });
  }
  return out;
})();
