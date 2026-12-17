import type { PracticeItem } from './types';

/**
 * Striver's A2Z DSA sheet (takeUforward). The official sheet lists problems only after a sign-in,
 * so titles and LeetCode links were read on 2026-12-17 from the public copy at
 * shivanshumishra23.github.io/Striver-A2Z-Sheet-with-GFG-links (steps 1 to 6.2), and steps 6.3 to 18 from the
 * index.html in that page's GitHub repository. A few of the copy's LeetCode links were wrong or missing and were fixed by hand.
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
# 6. Linked list: medium
middle-of-ll|Middle of a Linked List|middle-of-the-linked-list|Easy|linked-list|linked-list,fast-slow|Return the middle node (the second one when the length is even) with slow and fast pointers.
reverse-ll|Reverse a Linked List|reverse-linked-list|Easy|linked-list|linked-list,recursion|Reverse a singly linked list with three pointers, then recursively.
detect-loop|Detect a Loop in a Linked List|linked-list-cycle|Easy|linked-list|linked-list,fast-slow|Does the list have a cycle? Slow and fast pointers meet only if it does.
loop-start|Starting Point of a Loop|linked-list-cycle-ii|Medium|linked-list|linked-list,fast-slow|Find where the cycle begins by restarting one pointer from the head after they meet.
loop-length|Length of a Loop|-|Easy|linked-list|linked-list,fast-slow|Count the nodes in the cycle by walking once around from the meeting point.
palindrome-ll|Palindrome Linked List|palindrome-linked-list|Easy|linked-list|linked-list,fast-slow|Check if a list reads the same both ways by reversing its second half in place.
odd-even-ll|Odd Even Linked List|odd-even-linked-list|Medium|linked-list|linked-list|Put nodes at odd positions before those at even positions, keeping their order.
remove-nth-from-end|Remove Nth Node From End|remove-nth-node-from-end-of-list|Medium|linked-list|linked-list,two-pointers|Delete the n-th node from the end in one pass, with two pointers n apart.
delete-middle|Delete the Middle Node|delete-the-middle-node-of-a-linked-list|Medium|linked-list|linked-list,fast-slow|Remove the middle node by stopping the slow pointer one step before it.
sort-ll|Sort a Linked List|sort-list|Medium|linked-list|linked-list,merge-sort|Sort a list in O(n log n) with merge sort on the nodes.
sort-012-ll|Sort a Linked List of 0s, 1s and 2s|-|Medium|linked-list|linked-list|Sort a list of 0, 1 and 2 by relinking nodes into three chains.
intersection-ll|Intersection of Two Linked Lists|intersection-of-two-linked-lists|Easy|linked-list|linked-list,two-pointers|Find where two lists join by letting each pointer switch to the other head.
add-one-ll|Add 1 to a Number Stored as a List|-|Medium|linked-list|linked-list,recursion|Add one to a number stored most significant digit first, carrying back up.
add-two-numbers|Add Two Numbers|add-two-numbers|Medium|linked-list|linked-list,math|Add two numbers stored as reversed digit lists, carrying as you go.
# 6. Linked list: doubly linked
dll-delete-key|Delete All Occurrences of a Key in a DLL|-|Easy|linked-list|linked-list|Remove every node with a given value from a doubly linked list.
dll-pair-sum|Pairs With Given Sum in a Sorted DLL|-|Medium|linked-list|linked-list,two-pointers|List pairs that add up to k in a sorted doubly linked list, with pointers from both ends.
dll-remove-duplicates|Remove Duplicates From a Sorted DLL|-|Easy|linked-list|linked-list|Keep one node of each value in a sorted doubly linked list.
# 6. Linked list: hard
reverse-k-group|Reverse Nodes in k-Group|reverse-nodes-in-k-group|Hard|linked-list|linked-list|Reverse each block of k nodes, leaving a short last block as it is.
rotate-list|Rotate a Linked List|rotate-list|Medium|linked-list|linked-list|Rotate right by k by closing the list into a ring and cutting it in the right place.
flatten-ll|Flattening a Linked List|-|Medium|linked-list|linked-list,merge|Merge the sorted vertical lists hanging off a main list into one sorted list.
copy-random-list|Copy List With Random Pointer|copy-list-with-random-pointer|Medium|linked-list|linked-list,hashing|Deep-copy a list whose nodes also have a random pointer, with no extra map by interleaving.
# 7. Recursion: basics
pow-x-n|Pow(x, n)|powx-n|Medium|recursion-backtracking|recursion,fast-power|Raise x to the power n in O(log n) by squaring, negative n included.
count-good-numbers|Count Good Numbers|count-good-numbers|Medium|recursion-backtracking|recursion,fast-power,math|Count digit strings with even digits at even places and primes at odd ones, modulo 1e9+7.
sort-stack|Sort a Stack Using Recursion|-|Medium|recursion-backtracking|recursion,stack|Sort a stack with only push, pop and recursion: pop, sort the rest, insert in place.
reverse-stack|Reverse a Stack Using Recursion|-|Medium|recursion-backtracking|recursion,stack|Reverse a stack with recursion by inserting each popped item at the bottom.
# 7. Recursion: subsequences
binary-strings|Binary Strings Without Consecutive 1s|-|Easy|recursion-backtracking|recursion,backtracking|List the binary strings of length n that never have two 1s next to each other.
generate-parentheses|Generate Parentheses|generate-parentheses|Medium|recursion-backtracking|backtracking|Build every balanced string of n bracket pairs by tracking open and close counts.
subsets|Subsets (Power Set)|subsets|Medium|recursion-backtracking|backtracking,bitmask|List every subset of distinct numbers, by pick or skip, or with bitmasks.
count-subseq-sum-k|Count Subsequences With Sum K|-|Medium|recursion-backtracking|recursion,dp|Count subsequences that add up to k: pick or skip, then remember results.
exists-subseq-sum-k|Check a Subsequence With Sum K Exists|-|Medium|recursion-backtracking|recursion|Stop as soon as one subsequence reaching sum k is found.
combination-sum|Combination Sum|combination-sum|Medium|recursion-backtracking|backtracking|All combinations of candidates that add up to a target, each usable many times.
combination-sum-ii|Combination Sum II|combination-sum-ii|Medium|recursion-backtracking|backtracking|Combinations adding to a target, each number used once, no repeated combinations.
subset-sums|Subset Sums|-|Medium|recursion-backtracking|recursion|List the sums of all 2^n subsets in increasing order.
subsets-ii|Subsets II|subsets-ii|Medium|recursion-backtracking|backtracking|All subsets of a list with repeated values, without repeated subsets.
combination-sum-iii|Combination Sum III|combination-sum-iii|Medium|recursion-backtracking|backtracking|Choose k different digits from 1 to 9 that add up to n.
letter-combinations|Letter Combinations of a Phone Number|letter-combinations-of-a-phone-number|Medium|recursion-backtracking|backtracking|Every word a digit string could spell on a phone keypad.
# 7. Recursion: hard
palindrome-partitioning|Palindrome Partitioning|palindrome-partitioning|Medium|recursion-backtracking|backtracking|Every way to cut a string so each piece is a palindrome.
word-search|Word Search|word-search|Medium|recursion-backtracking|backtracking,grid|Can a word be traced through neighbouring grid cells without reusing a cell?
n-queens|N-Queens|n-queens|Hard|recursion-backtracking|backtracking|Place n queens so none attacks another, listing every board.
rat-in-maze|Rat in a Maze|-|Medium|recursion-backtracking|backtracking,grid|Every path from the top-left to the bottom-right of a 0/1 maze, as U D L R strings.
word-break|Word Break|word-break|Medium|dynamic-programming|dp,strings|Can a string be cut into dictionary words? Try each cut, then remember results.
m-coloring|M-Coloring Problem|-|Medium|recursion-backtracking|backtracking,graphs|Can the vertices be coloured with m colours so no edge joins two equal colours?
sudoku-solver|Sudoku Solver|sudoku-solver|Hard|recursion-backtracking|backtracking|Fill a Sudoku by trying digits in empty cells and undoing on a clash.
expression-add-operators|Expression Add Operators|expression-add-operators|Hard|recursion-backtracking|backtracking|Put +, − or × between digits so the expression equals a target.
# 8. Bit manipulation: basics
ith-bit|Check if the i-th Bit Is Set|-|Easy|arrays-hashing|bits|Test bit i with a shift and an AND.
odd-even-bit|Check Odd or Even With Bits|-|Easy|arrays-hashing|bits|A number is odd exactly when its lowest bit is 1.
power-of-two|Power of Two|power-of-two|Easy|arrays-hashing|bits|n is a power of two when n > 0 and n & (n − 1) is 0.
count-set-bits|Count Set Bits|-|Easy|arrays-hashing|bits|Count the 1 bits by clearing the lowest one each step.
set-rightmost-unset-bit|Set the Rightmost Unset Bit|-|Easy|arrays-hashing|bits|Turn on the lowest 0 bit with n OR (n + 1).
swap-two-numbers|Swap Two Numbers Without a Temp|-|Easy|arrays-hashing|bits|Swap two values with three XORs.
divide-two-integers|Divide Two Integers|divide-two-integers|Medium|arrays-hashing|bits,math|Integer division without *, / or %, by subtracting shifted copies of the divisor.
# 8. Bit manipulation: interview problems
min-bit-flips|Minimum Bit Flips to Convert a Number|minimum-bit-flips-to-convert-number|Easy|arrays-hashing|bits|Count the bits that differ: the set bits of a XOR b.
xor-l-to-r|XOR of Numbers From L to R|-|Medium|arrays-hashing|bits,xor|XOR of a range from the repeating pattern of XOR from 1 to n.
two-odd-occurrences|Two Numbers With Odd Occurrences|-|Medium|arrays-hashing|bits,xor|Split by one differing bit of the total XOR to separate the two odd-count values.
# 8. Advanced maths
prime-factors|Prime Factors of a Number|-|Medium|arrays-hashing|math,primes|List the distinct prime factors by trial division up to √n.
count-primes|Sieve of Eratosthenes|count-primes|Medium|arrays-hashing|math,sieve|Count primes below n by crossing out the multiples of each prime.
spf-factorisation|Prime Factorisation With a Sieve|-|Medium|arrays-hashing|math,sieve|Factor many numbers fast using a smallest prime factor table.
# 9. Stacks and queues: learning
stack-using-array|Implement a Stack Using an Array|-|Easy|stacks-queues|stack,design|Push, pop and top on an array with a top index.
queue-using-array|Implement a Queue Using an Array|-|Easy|stacks-queues|queue,design|A circular buffer with front, rear and size.
stack-using-queues|Implement Stack Using Queues|implement-stack-using-queues|Easy|stacks-queues|stack,queue,design|Make a stack from one queue by rotating it after each push.
queue-using-stacks|Implement Queue Using Stacks|implement-queue-using-stacks|Easy|stacks-queues|stack,queue,design|Make a queue from two stacks with amortised O(1) operations.
stack-using-ll|Implement a Stack Using a Linked List|-|Easy|stacks-queues|stack,linked-list|Push and pop at the head of a linked list.
queue-using-ll|Implement a Queue Using a Linked List|-|Easy|stacks-queues|queue,linked-list|Add at the tail and remove at the head of a linked list.
valid-parentheses|Valid Parentheses|valid-parentheses|Easy|stacks-queues|stack|Check that brackets close in the right order with a stack.
min-stack|Min Stack|min-stack|Medium|stacks-queues|stack,design|A stack that also returns its minimum in O(1).
# 9. Stacks and queues: expression conversion
infix-to-postfix|Infix to Postfix|-|Medium|stacks-queues|stack,expressions|Convert infix to postfix with an operator stack and precedence rules.
prefix-to-infix|Prefix to Infix|-|Medium|stacks-queues|stack,expressions|Read prefix from the right, joining two operands for each operator.
prefix-to-postfix|Prefix to Postfix|-|Medium|stacks-queues|stack,expressions|Convert prefix to postfix with a stack of strings.
postfix-to-prefix|Postfix to Prefix|-|Medium|stacks-queues|stack,expressions|Convert postfix to prefix with a stack of strings.
postfix-to-infix|Postfix to Infix|-|Medium|stacks-queues|stack,expressions|Rebuild a bracketed infix expression from postfix.
infix-to-prefix|Infix to Prefix|-|Medium|stacks-queues|stack,expressions|Reverse, swap brackets, convert to postfix, reverse again.
# 9. Stacks and queues: monotonic stack
next-greater-element|Next Greater Element I|next-greater-element-i|Easy|stacks-queues|monotonic-stack|For each query value, the first larger value to its right in another array.
next-greater-element-ii|Next Greater Element II|next-greater-element-ii|Medium|stacks-queues|monotonic-stack|Next larger value in a circular array, by walking it twice.
next-smaller-element|Next Smaller Element|-|Medium|stacks-queues|monotonic-stack|For each value, the first smaller value to its right.
count-nges|Number of Greater Elements to the Right|-|Medium|stacks-queues|counting|For each queried index, how many later values are larger.
trapping-rain-water|Trapping Rain Water|trapping-rain-water|Hard|two-pointers|two-pointers,stack|Water held between bars, set by the lower of the best walls on each side.
sum-subarray-mins|Sum of Subarray Minimums|sum-of-subarray-minimums|Medium|stacks-queues|monotonic-stack|Sum the minimum of every subarray by counting where each value is the minimum.
online-stock-span|Online Stock Span|online-stock-span|Medium|stacks-queues|monotonic-stack,design|For each price, how many days in a row up to today had prices at most today's.
asteroid-collision|Asteroid Collision|asteroid-collision|Medium|stacks-queues|stack|Simulate asteroids crashing and report the survivors.
sum-subarray-ranges|Sum of Subarray Ranges|sum-of-subarray-ranges|Medium|stacks-queues|monotonic-stack|Sum of max − min over all subarrays: the total of maxima minus the total of minima.
remove-k-digits|Remove K Digits|remove-k-digits|Medium|stacks-queues|monotonic-stack,greedy|Smallest number after deleting k digits, keeping digits rising on a stack.
largest-rectangle-histogram|Largest Rectangle in Histogram|largest-rectangle-in-histogram|Hard|stacks-queues|monotonic-stack|Biggest rectangle under the bars, from the nearest smaller bar on each side.
maximal-rectangle|Maximal Rectangle|maximal-rectangle|Hard|stacks-queues|monotonic-stack,dp|Largest all-ones rectangle in a binary matrix, treating each row as a histogram.
# 9. Stacks and queues: implementation
sliding-window-maximum|Sliding Window Maximum|sliding-window-maximum|Hard|sliding-window|deque,monotonic-queue|Maximum of every window of size k with a decreasing deque.
celebrity|The Celebrity Problem|-|Medium|stacks-queues|two-pointers|Find the person everyone knows who knows nobody, ruling out one person per question.
rotting-oranges|Rotting Oranges|rotting-oranges|Medium|graphs|bfs,grid|Minutes until every orange rots, by BFS from all rotten ones at once.
lru-cache|LRU Cache|lru-cache|Medium|linked-list|design,hashing,linked-list|A fixed-size cache that drops the least recently used key, with a map and a doubly linked list.
lfu-cache|LFU Cache|lfu-cache|Hard|linked-list|design,hashing|A cache that drops the least frequently used key, the oldest on ties.
# 10. Sliding window: medium
longest-substring-no-repeat|Longest Substring Without Repeating Characters|longest-substring-without-repeating-characters|Medium|sliding-window|sliding-window,hashing|Longest window of distinct characters, jumping the left edge past a repeat.
max-consecutive-ones-iii|Max Consecutive Ones III|max-consecutive-ones-iii|Medium|sliding-window|sliding-window|Longest run of 1s if you may flip at most k zeros.
fruit-into-baskets|Fruit Into Baskets|fruit-into-baskets|Medium|sliding-window|sliding-window|Longest window holding at most two different values.
character-replacement|Longest Repeating Character Replacement|longest-repeating-character-replacement|Medium|sliding-window|sliding-window|Longest window that can become one letter with at most k changes.
binary-subarrays-sum|Binary Subarrays With Sum|binary-subarrays-with-sum|Medium|sliding-window|sliding-window,prefix-sum|Count 0/1 subarrays adding to goal: atMost(goal) − atMost(goal − 1).
nice-subarrays|Count Number of Nice Subarrays|count-number-of-nice-subarrays|Medium|sliding-window|sliding-window|Count subarrays with exactly k odd numbers.
substrings-three-chars|Substrings Containing All Three Characters|number-of-substrings-containing-all-three-characters|Medium|sliding-window|sliding-window|Count substrings that contain a, b and c at least once.
max-points-cards|Maximum Points From Cards|maximum-points-you-can-obtain-from-cards|Medium|sliding-window|sliding-window,prefix-sum|Take k cards from the two ends for the best sum, or drop the cheapest middle window.
# 10. Sliding window: hard
at-most-k-distinct|Longest Substring With At Most K Distinct Characters|longest-substring-with-at-most-k-distinct-characters|Medium|sliding-window|sliding-window,hashing|Longest window with no more than k different characters.
subarrays-k-different|Subarrays With K Different Integers|subarrays-with-k-different-integers|Hard|sliding-window|sliding-window|Count subarrays with exactly k distinct values: atMost(k) − atMost(k − 1).
minimum-window-substring|Minimum Window Substring|minimum-window-substring|Hard|sliding-window|sliding-window,hashing|Shortest window of s holding every character of t, counts included.
minimum-window-subsequence|Minimum Window Subsequence|minimum-window-subsequence|Hard|sliding-window|two-pointers,dp|Shortest window of s that contains t as a subsequence.
# 11. Heaps: learning
heap-implementation|Min Heap and Max Heap Implementation|-|Medium|heaps|heap,design|Build a binary heap on an array with sift up and sift down.
is-min-heap|Check if an Array Is a Min Heap|-|Easy|heaps|heap|Every parent must be at most its children: compare i with 2i + 1 and 2i + 2.
min-to-max-heap|Convert a Min Heap to a Max Heap|-|Medium|heaps|heap|Heapify from the bottom up into a max heap in O(n).
# 11. Heaps: medium
kth-largest-array|Kth Largest Element in an Array|kth-largest-element-in-an-array|Medium|heaps|heap,quickselect|Keep a min heap of size k, or use quickselect.
kth-smallest-array|Kth Smallest Element|-|Medium|heaps|heap,quickselect|Keep a max heap of size k so its top is the k-th smallest.
sort-k-sorted|Sort a Nearly Sorted Array|-|Medium|heaps|heap|Each value is at most k places from its spot; a heap of k + 1 sorts it in O(n log k).
merge-k-sorted-lists|Merge k Sorted Lists|merge-k-sorted-lists|Hard|heaps|heap,linked-list|Merge k sorted lists by always taking the smallest head from a heap.
array-rank|Replace Elements by Their Rank|rank-transform-of-an-array|Easy|heaps|sorting,hashing|Replace each value with its rank among the distinct values.
task-scheduler|Task Scheduler|task-scheduler|Medium|heaps|greedy,heap|Fewest time slots to run tasks when equal tasks need n gaps between them.
hand-of-straights|Hand of Straights|hand-of-straights|Medium|heaps|greedy,ordered-map|Can the cards be split into runs of consecutive values of a fixed size?
# 11. Heaps: hard
design-twitter|Design Twitter|design-twitter|Medium|heaps|design,heap|Post, follow and a feed of the 10 latest posts by merging per-user lists.
connect-ropes|Connect Ropes With Minimum Cost|minimum-cost-to-connect-sticks|Medium|heaps|heap,greedy|Always join the two shortest ropes; each join costs their total length.
kth-largest-stream|Kth Largest Element in a Stream|kth-largest-element-in-a-stream|Easy|heaps|heap,design|After each new number, report the k-th largest with a min heap of size k.
max-sum-combination|Maximum Sum Combinations|-|Medium|heaps|heap|Top k sums a[i] + b[j], growing out from the largest pair with a heap.
median-data-stream|Find Median From Data Stream|find-median-from-data-stream|Hard|heaps|heap,design|Median after each insert with a max heap for the lower half and a min heap for the upper.
top-k-frequent|Top K Frequent Elements|top-k-frequent-elements|Medium|heaps|heap,bucket-sort,hashing|The k most frequent values, by heap or by frequency buckets.
# 12. Greedy: easy
assign-cookies|Assign Cookies|assign-cookies|Easy|greedy|greedy,sorting|Feed the most children by giving each the smallest cookie that satisfies them.
fractional-knapsack|Fractional Knapsack|-|Medium|greedy|greedy,sorting|Best value in a bag when items can be cut, taking the best value per weight first.
min-coins-greedy|Minimum Coins With Standard Notes|-|Easy|greedy|greedy|Fewest notes and coins for an amount using the standard Indian denominations.
lemonade-change|Lemonade Change|lemonade-change|Easy|greedy|greedy|Can everyone get change, paying 15 back with a 10 and a 5 when possible?
valid-parenthesis-string|Valid Parenthesis String|valid-parenthesis-string|Medium|greedy|greedy|Brackets with * wildcards: track the range of possible open counts.
# 12. Greedy: medium and hard
n-meetings|N Meetings in One Room|-|Easy|greedy|greedy,intervals|Most meetings in one room by always taking the one that ends first.
jump-game|Jump Game|jump-game|Medium|greedy|greedy|Can you reach the last index? Track the farthest place you can reach.
jump-game-ii|Jump Game II|jump-game-ii|Medium|greedy|greedy,bfs|Fewest jumps to the end, treating each reach range as one BFS level.
min-platforms|Minimum Platforms|-|Medium|greedy|greedy,sorting|Most trains at the station at once, sweeping sorted arrivals and departures.
job-sequencing|Job Sequencing|-|Medium|greedy|greedy,dsu|Pick jobs with deadlines to maximise profit, each in the latest free slot.
candy|Candy|candy|Hard|greedy|greedy|Fewest candies so a higher rated child gets more than each neighbour, in two passes.
sjf-scheduling|Shortest Job First|-|Easy|greedy|greedy,sorting|Average waiting time when the shortest jobs run first.
lru-page-faults|LRU Page Replacement|-|Medium|greedy|hashing,simulation|Count page faults when memory drops the least recently used page.
insert-interval|Insert Interval|insert-interval|Medium|greedy|intervals|Add an interval to sorted non-overlapping ones and merge any overlaps.
non-overlapping-intervals|Non-overlapping Intervals|non-overlapping-intervals|Medium|greedy|greedy,intervals|Fewest intervals to remove so the rest do not overlap, keeping the earliest ends.
# 13. Binary trees: traversals
preorder|Binary Tree Preorder Traversal|binary-tree-preorder-traversal|Easy|trees|trees,dfs|Root, left, right, recursively and with an explicit stack.
inorder|Binary Tree Inorder Traversal|binary-tree-inorder-traversal|Easy|trees|trees,dfs,morris|Left, root, right, recursively, with a stack, and with Morris threading.
postorder|Binary Tree Postorder Traversal|binary-tree-postorder-traversal|Easy|trees|trees,dfs|Left, right, root, recursively and with one or two stacks.
level-order|Binary Tree Level Order Traversal|binary-tree-level-order-traversal|Medium|trees|trees,bfs|Values level by level with a queue.
all-traversals-one-pass|Preorder, Inorder and Postorder in One Pass|-|Medium|trees|trees,stack|All three orders in one walk, using a stack of node and visit count.
# 13. Binary trees: medium
max-depth|Maximum Depth of Binary Tree|maximum-depth-of-binary-tree|Easy|trees|trees,dfs|Height is 1 plus the taller child's height.
balanced-tree|Balanced Binary Tree|balanced-binary-tree|Easy|trees|trees,dfs|Subtree heights differ by at most 1 everywhere, checked in one pass.
diameter|Diameter of Binary Tree|diameter-of-binary-tree|Easy|trees|trees,dfs|Longest path between two nodes: left height plus right height at the best node.
max-path-sum|Binary Tree Maximum Path Sum|binary-tree-maximum-path-sum|Hard|trees|trees,dfs|Best sum along any path, dropping branches that would lower it.
same-tree|Same Tree|same-tree|Easy|trees|trees,dfs|Are two trees equal in shape and values?
zigzag|Zigzag Level Order Traversal|binary-tree-zigzag-level-order-traversal|Medium|trees|trees,bfs|Level order with the direction flipping on each level.
boundary|Boundary of Binary Tree|boundary-of-binary-tree|Medium|trees|trees,dfs|Left edge, leaves, then the right edge reversed, anticlockwise from the root.
vertical-order|Vertical Order Traversal|vertical-order-traversal-of-a-binary-tree|Hard|trees|trees,bfs,sorting|Columns left to right, each sorted by row and then value.
top-view|Top View of Binary Tree|-|Medium|trees|trees,bfs|The first node seen in each column from above, by BFS with column numbers.
bottom-view|Bottom View of Binary Tree|-|Medium|trees|trees,bfs|The last node seen in each column from above.
right-side-view|Binary Tree Right Side View|binary-tree-right-side-view|Medium|trees|trees,bfs,dfs|The last node of each level, or the first on a right-first DFS.
symmetric-tree|Symmetric Tree|symmetric-tree|Easy|trees|trees,dfs|Is the tree its own mirror? Compare outer pairs and inner pairs.
# 13. Binary trees: hard
root-to-node-path|Root to Node Path|-|Medium|trees|trees,dfs|The values from the root down to a given node, backing out of dead ends.
lca-bt|Lowest Common Ancestor of a Binary Tree|lowest-common-ancestor-of-a-binary-tree|Medium|trees|trees,dfs|The deepest node with both p and q below it.
max-width|Maximum Width of Binary Tree|maximum-width-of-binary-tree|Medium|trees|trees,bfs|Widest level counting gaps, using heap-style position numbers.
children-sum|Children Sum Property|-|Medium|trees|trees,dfs|Does every node equal the sum of its children's values?
distance-k|All Nodes Distance K in Binary Tree|all-nodes-distance-k-in-binary-tree|Medium|trees|trees,bfs|Nodes exactly k edges from a target, using parent links and BFS.
burn-tree|Time to Burn a Binary Tree|amount-of-time-for-binary-tree-to-be-infected|Medium|trees|trees,bfs|Minutes for fire from one node to reach every node, spreading to parent and children.
count-complete-nodes|Count Complete Tree Nodes|count-complete-tree-nodes|Easy|trees|trees,binary-search|Count a complete tree's nodes in O(log² n) using equal left and right heights.
build-pre-in|Build a Tree From Preorder and Inorder|construct-binary-tree-from-preorder-and-inorder-traversal|Medium|trees|trees,divide-and-conquer|Preorder gives the root, inorder splits the left and right parts.
build-in-post|Build a Tree From Inorder and Postorder|construct-binary-tree-from-inorder-and-postorder-traversal|Medium|trees|trees,divide-and-conquer|Rebuild a tree with each root taken from the end of postorder.
serialize-tree|Serialize and Deserialize Binary Tree|serialize-and-deserialize-binary-tree|Hard|trees|trees,bfs,design|Turn a tree into a string and back, marking empty children.
morris-preorder|Morris Preorder Traversal|-|Medium|trees|trees,morris|Preorder with O(1) extra space by threading each node's predecessor.
flatten-tree|Flatten Binary Tree to Linked List|flatten-binary-tree-to-linked-list|Medium|trees|trees,dfs|Rewire a tree into a right-only chain in preorder.
# 14. Binary search trees
search-bst|Search in a BST|search-in-a-binary-search-tree|Easy|trees|bst|Find a value by going left or right at each node.
min-max-bst|Minimum and Maximum in a BST|-|Easy|trees|bst|The leftmost node holds the minimum and the rightmost the maximum.
ceil-bst|Ceil in a BST|-|Medium|trees|bst|Smallest value at least x, narrowing like binary search.
floor-bst|Floor in a BST|-|Medium|trees|bst|Largest value at most x.
insert-bst|Insert Into a BST|insert-into-a-binary-search-tree|Medium|trees|bst|Walk down to the empty spot where the value belongs.
delete-bst|Delete Node in a BST|delete-node-in-a-bst|Medium|trees|bst|Remove a key, replacing it with its successor when it has two children.
kth-smallest-bst|Kth Smallest Element in a BST|kth-smallest-element-in-a-bst|Medium|trees|bst,inorder|The k-th value of an inorder walk.
validate-bst|Validate Binary Search Tree|validate-binary-search-tree|Medium|trees|bst|Check each node lies inside the range its ancestors allow.
lca-bst|Lowest Common Ancestor of a BST|lowest-common-ancestor-of-a-binary-search-tree|Medium|trees|bst|Walk down until p and q fall on different sides.
bst-from-preorder|BST From Preorder Traversal|construct-binary-search-tree-from-preorder-traversal|Medium|trees|bst|Rebuild a BST from its preorder in O(n) with an upper bound.
inorder-successor|Inorder Successor in a BST|inorder-successor-in-bst|Medium|trees|bst|The smallest value greater than the key.
bst-iterator|BST Iterator|binary-search-tree-iterator|Medium|trees|bst,stack,design|next() and hasNext() over a BST in order using O(h) memory.
merge-two-bsts|All Elements in Two BSTs|all-elements-in-two-binary-search-trees|Medium|trees|bst,stack|Merge two BSTs into one sorted list with two inorder iterators.
two-sum-bst|Two Sum IV in a BST|two-sum-iv-input-is-a-bst|Easy|trees|bst,two-pointers|Is there a pair adding to k? Use a forward and a backward BST iterator.
recover-bst|Recover Binary Search Tree|recover-binary-search-tree|Medium|trees|bst,inorder|Two nodes were swapped; find them in an inorder walk and swap them back.
largest-bst|Largest BST in a Binary Tree|-|Hard|trees|bst,dfs|Size of the largest subtree that is a BST, from min, max and size passed upward.
# 15. Graphs: basics
graph-bfs|BFS of a Graph|-|Easy|graphs|bfs|Visit vertices level by level from a source with a queue.
graph-dfs|DFS of a Graph|-|Easy|graphs|dfs|Go as deep as possible along each edge before backing up.
connected-components|Connected Components|-|Easy|graphs|dfs,bfs|Count the groups of vertices joined by paths.
# 15. Graphs: BFS and DFS problems
number-of-provinces|Number of Provinces|number-of-provinces|Medium|graphs|dfs,dsu|Count groups of connected cities from an adjacency matrix.
number-of-islands|Number of Islands|number-of-islands|Medium|graphs|dfs,bfs,grid|Count groups of land cells joined up, down, left and right.
flood-fill|Flood Fill|flood-fill|Easy|graphs|dfs,grid|Recolour the region joined to a starting cell.
cycle-undirected|Cycle in an Undirected Graph|-|Medium|graphs|bfs,dfs|A cycle exists if BFS or DFS reaches a visited vertex that is not the parent.
zero-one-matrix|01 Matrix|01-matrix|Medium|graphs|bfs,grid|Distance from each cell to the nearest 0, by BFS from all 0s at once.
surrounded-regions|Surrounded Regions|surrounded-regions|Medium|graphs|dfs,grid|Flip O regions that do not touch the border, marking border-joined Os first.
number-of-enclaves|Number of Enclaves|number-of-enclaves|Medium|graphs|dfs,bfs,grid|Land cells that cannot walk off the grid.
word-ladder|Word Ladder|word-ladder|Hard|graphs|bfs,strings|Fewest one-letter changes from start to end through a word list, by BFS.
word-ladder-ii|Word Ladder II|word-ladder-ii|Hard|graphs|bfs,backtracking|All shortest change sequences, by BFS layers then backtracking.
distinct-islands|Number of Distinct Islands|number-of-distinct-islands|Medium|graphs|dfs,hashing,grid|Count island shapes up to shifting, recording each shape relative to its first cell.
bipartite|Is Graph Bipartite?|is-graph-bipartite|Medium|graphs|bfs,dfs,coloring|Two-colour the graph so every edge joins different colours.
cycle-directed|Cycle in a Directed Graph|-|Medium|graphs|dfs,topological-sort|A cycle exists when DFS meets a vertex still on its current path, or Kahn's algorithm cannot finish.
# 15. Graphs: topological sort
topo-sort|Topological Sort|-|Medium|graphs|dfs,bfs,topological-sort|Order vertices so every edge points forward, by DFS finish order or Kahn's algorithm.
course-schedule|Course Schedule|course-schedule|Medium|graphs|topological-sort|Can every course be finished given prerequisites? Only if there is no cycle.
course-schedule-ii|Course Schedule II|course-schedule-ii|Medium|graphs|topological-sort|An order to take every course, or none if that is impossible.
eventual-safe-states|Find Eventual Safe States|find-eventual-safe-states|Medium|graphs|topological-sort|Nodes from which every path ends at a terminal node, by Kahn's algorithm on reversed edges.
alien-dictionary|Alien Dictionary|alien-dictionary|Hard|graphs|topological-sort,strings|The letter order behind a sorted list of alien words.
# 15. Graphs: shortest paths
shortest-path-unit|Shortest Path With Unit Weights|-|Easy|graphs|bfs|Distances from a source in an unweighted graph, by BFS.
shortest-path-dag|Shortest Path in a DAG|-|Medium|graphs|topological-sort,dp|Relax edges in topological order for weighted distances in O(V + E).
dijkstra|Dijkstra's Algorithm|-|Medium|graphs|dijkstra,heap|Shortest paths from one source with non-negative weights, using a priority queue.
shortest-path-binary-matrix|Shortest Path in Binary Matrix|shortest-path-in-binary-matrix|Medium|graphs|bfs,grid|Shortest 8-direction path through 0 cells.
min-effort-path|Path With Minimum Effort|path-with-minimum-effort|Medium|graphs|dijkstra,grid|Route that keeps the largest height step smallest, by Dijkstra on a max instead of a sum.
cheapest-flights|Cheapest Flights Within K Stops|cheapest-flights-within-k-stops|Medium|graphs|bfs,bellman-ford|Cheapest route with at most k stops, by BFS over the number of stops.
network-delay|Network Delay Time|network-delay-time|Medium|graphs|dijkstra|Time for a signal to reach every node: the largest shortest distance.
ways-to-arrive|Number of Ways to Arrive at Destination|number-of-ways-to-arrive-at-destination|Medium|graphs|dijkstra,dp|Count the shortest paths by carrying a count through Dijkstra.
min-multiplications|Minimum Multiplications to Reach End|-|Medium|graphs|bfs|Fewest multiplications by array values, modulo 100000, to turn start into end.
bellman-ford|Bellman-Ford Algorithm|-|Medium|graphs|bellman-ford|Shortest paths with negative edges by V − 1 rounds of relaxing, plus a negative cycle check.
floyd-warshall|Floyd-Warshall Algorithm|-|Medium|graphs|floyd-warshall,dp|All-pairs shortest paths, allowing one more middle vertex each round.
city-fewest-neighbours|City With the Fewest Reachable Neighbours|find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance|Medium|graphs|floyd-warshall|The city that reaches the fewest others within a distance limit, the largest number on ties.
# 15. Graphs: MST and disjoint sets
prims-mst|Minimum Spanning Tree With Prim's|-|Medium|graphs|mst,heap|Grow a tree from one vertex by always adding the cheapest edge leaving it.
disjoint-set|Disjoint Set Union|-|Medium|graphs|dsu|Union by rank or size with path compression, for near-constant merges and lookups.
kruskal|Kruskal's Algorithm|-|Medium|graphs|mst,dsu|Sort the edges and keep each one that joins two different components.
network-connected|Operations to Make a Network Connected|number-of-operations-to-make-network-connected|Medium|graphs|dsu|Spare cables needed to join every computer: components − 1.
most-stones-removed|Most Stones Removed With Same Row or Column|most-stones-removed-with-same-row-or-column|Medium|graphs|dsu|Stones minus the number of row and column components.
accounts-merge|Accounts Merge|accounts-merge|Medium|graphs|dsu,hashing|Join accounts that share an email and list each person's emails in order.
islands-ii|Number of Islands II|number-of-islands-ii|Hard|graphs|dsu,grid|Island count after each new land cell, with union-find.
largest-island|Making a Large Island|making-a-large-island|Hard|graphs|dsu,grid|Largest island after turning at most one 0 into a 1.
swim-rising-water|Swim in Rising Water|swim-in-rising-water|Hard|graphs|dijkstra,dsu,grid|Earliest time to cross the grid when you can only stand on cells at most the current time.
# 15. Graphs: other algorithms
bridges|Bridges in a Graph|critical-connections-in-a-network|Hard|graphs|tarjan,dfs|Edges whose removal splits the graph, using discovery and low times.
articulation-points|Articulation Points|-|Hard|graphs|tarjan,dfs|Vertices whose removal splits the graph.
kosaraju|Strongly Connected Components (Kosaraju)|-|Hard|graphs|scc,dfs|Count strongly connected components with two DFS passes.
# 16. DP: 1D
climbing-stairs|Climbing Stairs|climbing-stairs|Easy|dynamic-programming|dp|Ways to climb n steps taking one or two at a time.
frog-jump|Frog Jump|-|Easy|dynamic-programming|dp|Least energy to reach the last stone jumping one or two, paying the height difference.
frog-jump-k|Frog Jump With K Distances|-|Medium|dynamic-programming|dp|The same, but each jump may go up to k stones.
max-non-adjacent|Maximum Sum of Non-Adjacent Elements|house-robber|Medium|dynamic-programming|dp|Best sum picking no two neighbours.
house-robber-ii|House Robber II|house-robber-ii|Medium|dynamic-programming|dp|No two neighbours on a circle: run the line version twice.
# 16. DP: 2D and grids
ninja-training|Ninja's Training|-|Medium|dynamic-programming|dp|Best points over days doing one of three activities, never the same twice in a row.
unique-paths|Unique Paths|unique-paths|Medium|dynamic-programming|dp,grid|Paths from the top-left to the bottom-right moving right or down.
unique-paths-ii|Unique Paths II|unique-paths-ii|Medium|dynamic-programming|dp,grid|The same, but some cells are blocked.
minimum-path-sum|Minimum Path Sum|minimum-path-sum|Medium|dynamic-programming|dp,grid|Cheapest right-or-down path through a grid.
triangle|Triangle|triangle|Medium|dynamic-programming|dp|Cheapest top-to-bottom path in a triangle, solved from the bottom up.
min-falling-path|Minimum Falling Path Sum|minimum-falling-path-sum|Medium|dynamic-programming|dp,grid|Cheapest path down a matrix moving straight or diagonally.
cherry-pickup-ii|Cherry Pickup II|cherry-pickup-ii|Hard|dynamic-programming|dp,3d-dp|Two robots walk down together collecting cherries; DP on the row and both columns.
# 16. DP: subsequences
subset-sum|Subset Sum Equal to Target|-|Medium|dynamic-programming|dp,knapsack|Does some subset add up to the target?
partition-equal|Partition Equal Subset Sum|partition-equal-subset-sum|Medium|dynamic-programming|dp,knapsack|Split into two equal-sum halves: a subset reaching half the total.
min-subset-diff|Two Subsets With Minimum Difference|-|Hard|dynamic-programming|dp,knapsack|Smallest difference between two subset sums, from the table of reachable sums.
count-subsets-sum-k|Count Subsets With Sum K|-|Medium|dynamic-programming|dp,knapsack|Number of subsets adding to k, taking care with zeros.
count-partitions-diff|Count Partitions With Given Difference|-|Medium|dynamic-programming|dp,knapsack|Ways to split so the sums differ by d: subsets adding to (total − d) / 2.
knapsack-01|0/1 Knapsack|-|Medium|dynamic-programming|dp,knapsack|Most value within a weight limit, each item taken at most once.
coin-change|Coin Change|coin-change|Medium|dynamic-programming|dp,unbounded-knapsack|Fewest coins for an amount, coins reusable.
target-sum|Target Sum|target-sum|Medium|dynamic-programming|dp,knapsack|Signs on each number to reach a target, turned into counting subsets.
coin-change-ii|Coin Change II|coin-change-2|Medium|dynamic-programming|dp,unbounded-knapsack|Number of coin combinations that make an amount.
unbounded-knapsack|Unbounded Knapsack|-|Medium|dynamic-programming|dp,unbounded-knapsack|Most value within a weight limit, items reusable.
rod-cutting|Rod Cutting|-|Medium|dynamic-programming|dp,unbounded-knapsack|Best price for cutting a rod into lengths with given prices.
# 16. DP: strings
lcs|Longest Common Subsequence|longest-common-subsequence|Medium|dynamic-programming|dp,strings|Length of the longest subsequence shared by two strings.
print-lcs|Print the Longest Common Subsequence|-|Medium|dynamic-programming|dp,strings|Recover one longest common subsequence by walking the table back.
longest-common-substring|Longest Common Substring|-|Medium|dynamic-programming|dp,strings|Longest unbroken run shared by two strings.
longest-palindromic-subsequence|Longest Palindromic Subsequence|longest-palindromic-subsequence|Medium|dynamic-programming|dp,strings|The LCS of a string and its reverse.
min-insertions-palindrome|Minimum Insertions to Make a Palindrome|minimum-insertion-steps-to-make-a-string-palindrome|Hard|dynamic-programming|dp,strings|Length minus the longest palindromic subsequence.
delete-operation|Delete Operation for Two Strings|delete-operation-for-two-strings|Medium|dynamic-programming|dp,strings|Fewest deletions to make two strings equal, from their LCS.
shortest-common-supersequence|Shortest Common Supersequence|shortest-common-supersequence|Hard|dynamic-programming|dp,strings|Shortest string holding both as subsequences, built from the LCS table.
distinct-subsequences|Distinct Subsequences|distinct-subsequences|Hard|dynamic-programming|dp,strings|Number of ways t appears as a subsequence of s.
edit-distance|Edit Distance|edit-distance|Medium|dynamic-programming|dp,strings|Fewest inserts, deletes and replaces to turn one word into another.
wildcard-matching|Wildcard Matching|wildcard-matching|Hard|dynamic-programming|dp,strings|Match a string against a pattern with ? and *.
# 16. DP: stocks
stock-ii|Best Time to Buy and Sell Stock II|best-time-to-buy-and-sell-stock-ii|Medium|dynamic-programming|dp,greedy|Any number of trades, holding one share at a time.
stock-iii|Best Time to Buy and Sell Stock III|best-time-to-buy-and-sell-stock-iii|Hard|dynamic-programming|dp|At most two trades.
stock-iv|Best Time to Buy and Sell Stock IV|best-time-to-buy-and-sell-stock-iv|Hard|dynamic-programming|dp|At most k trades.
stock-cooldown|Stock With Cooldown|best-time-to-buy-and-sell-stock-with-cooldown|Medium|dynamic-programming|dp|Any number of trades with a one-day rest after each sale.
stock-fee|Stock With Transaction Fee|best-time-to-buy-and-sell-stock-with-transaction-fee|Medium|dynamic-programming|dp|Any number of trades, paying a fee on each.
# 16. DP: LIS
lis|Longest Increasing Subsequence|longest-increasing-subsequence|Medium|dynamic-programming|dp,binary-search|Length of the longest strictly increasing subsequence, in O(n log n) with tails.
print-lis|Print the Longest Increasing Subsequence|-|Medium|dynamic-programming|dp|Recover one longest increasing subsequence with parent links.
largest-divisible-subset|Largest Divisible Subset|largest-divisible-subset|Medium|dynamic-programming|dp,sorting|Biggest set where every pair divides, as an LIS over sorted numbers.
longest-string-chain|Longest String Chain|longest-string-chain|Medium|dynamic-programming|dp,strings|Longest chain of words, each one letter longer than the last.
longest-bitonic|Longest Bitonic Subsequence|-|Medium|dynamic-programming|dp|Longest subsequence that rises then falls, from LIS on each side.
number-of-lis|Number of Longest Increasing Subsequences|number-of-longest-increasing-subsequence|Medium|dynamic-programming|dp|Count how many LIS there are by carrying counts next to lengths.
# 16. DP: partitions
mcm|Matrix Chain Multiplication|-|Hard|dynamic-programming|dp,interval-dp|Cheapest bracketing of a chain of matrix products, memoised then bottom-up.
cut-stick|Minimum Cost to Cut a Stick|minimum-cost-to-cut-a-stick|Hard|dynamic-programming|dp,interval-dp|Order the cuts to keep the total cut length smallest.
burst-balloons|Burst Balloons|burst-balloons|Hard|dynamic-programming|dp,interval-dp|Choose which balloon bursts last in each range to get the most coins.
boolean-parenthesization|Boolean Expression to True|-|Hard|dynamic-programming|dp,interval-dp|Ways to bracket T and F with AND, OR and XOR so the result is true.
palindrome-partitioning-ii|Palindrome Partitioning II|palindrome-partitioning-ii|Hard|dynamic-programming|dp|Fewest cuts so every piece is a palindrome.
partition-max-sum|Partition Array for Maximum Sum|partition-array-for-maximum-sum|Medium|dynamic-programming|dp|Split into blocks of at most k, each turned into its maximum, for the biggest sum.
# 16. DP: squares
count-squares|Count Square Submatrices With All Ones|count-square-submatrices-with-all-ones|Medium|dynamic-programming|dp,grid|Each cell's largest square ending there adds that many squares.
# 17. Tries
trie|Implement Trie|implement-trie-prefix-tree|Medium|trees|trie,design|Insert, search and prefix checks on a tree of letters.
trie-ii|Implement Trie II|-|Medium|trees|trie,design|A trie that counts words equal to or starting with a string, and erases words.
longest-complete-word|Longest Word With All Prefixes|-|Medium|trees|trie|Longest word whose every prefix is also in the list, the smallest on ties.
distinct-substrings|Number of Distinct Substrings|-|Hard|trees|trie,strings|Count different substrings by adding every suffix to a trie.
max-xor-pair|Maximum XOR of Two Numbers|maximum-xor-of-two-numbers-in-an-array|Medium|trees|trie,bits|Best XOR of two values, walking a bit trie toward opposite bits.
max-xor-queries|Maximum XOR With an Element From Array|maximum-xor-with-an-element-from-array|Hard|trees|trie,bits,offline|XOR queries with a limit, by sorting queries and adding values in order.
# 18. Strings: hard
bracket-reversals|Minimum Bracket Reversals|-|Medium|stacks-queues|stack,greedy|Fewest flips to balance a bracket string, or −1 when its length is odd.
count-and-say|Count and Say|count-and-say|Medium|arrays-hashing|strings|Build each term by reading the previous one aloud as runs.
rabin-karp|Rabin-Karp Pattern Search|-|Medium|arrays-hashing|strings,hashing|Find a pattern by comparing rolling hashes of windows.
z-function|Z-Function Pattern Search|-|Medium|arrays-hashing|strings,z-function|For each position, the longest match with the string's prefix; find patterns with it.
kmp|KMP and the LPS Array|-|Hard|arrays-hashing|strings,kmp|Find a pattern in linear time using the longest prefix that is also a suffix.
shortest-palindrome|Shortest Palindrome|shortest-palindrome|Hard|arrays-hashing|strings,kmp|Fewest letters added in front to make a palindrome, from the longest palindromic prefix.
longest-happy-prefix|Longest Happy Prefix|longest-happy-prefix|Hard|arrays-hashing|strings,kmp|Longest proper prefix that is also a suffix: the last LPS value.
count-palindromic-subsequences|Count Palindromic Subsequences|-|Hard|dynamic-programming|dp,strings|Number of palindromic subsequences, by interval DP.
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
