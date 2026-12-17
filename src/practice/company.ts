import type { PracticeItem } from './types';

/**
 * Most-asked company interview questions on LeetCode.
 * Source: the public GitHub repository liquidslr/interview-company-wise-problems (each company's "All" CSV:
 * difficulty, title, frequency, link, topics), read on 2026-12-17 for the 34 companies below that have at least 20 rows.
 * A problem is listed if it is in any company's top 30 by frequency, and tagged with every company that has it in its
 * top 50, most frequent first. Groups say how many companies ask it. SQL, shell, concurrency and JavaScript-only
 * problems are left out, since this site teaches DSA in Java. Only titles, links, difficulty and topic tags are
 * taken from the source; summaries and lessons on this site are our own.
 * Format: "slug|Title|difficulty|topic|tags|companies|group".
 */
const RAW = `
lru-cache|LRU Cache|Medium|linked-list|hash-table,linked-list,design,doubly-linked-list|Apple,Oracle,Nvidia,Amazon,PayPal,Adobe,Microsoft,Samsung,Walmart Labs,Goldman Sachs,Intuit,Qualcomm,Visa,Cisco,Salesforce,Morgan Stanley,Tesla,Uber,Netflix,PhonePe,Bloomberg,LinkedIn,Meta,Swiggy,Zomato,Snowflake,Atlassian|Asked by 10+ companies
merge-intervals|Merge Intervals|Medium|sorting|array,sorting,quicksort|Tesla,Bloomberg,Apple,Zoho,Atlassian,Adobe,Netflix,Walmart Labs,Goldman Sachs,Morgan Stanley,Visa,Amazon,Oracle,Microsoft,Meta,Salesforce,Google,PayPal,Zomato,Nvidia,Intuit,Infosys,Cisco,Swiggy,Flipkart,Samsung,LinkedIn|Asked by 10+ companies
longest-substring-without-repeating-characters|Longest Substring Without Repeating Characters|Medium|sliding-window|hash-table,string,sliding-window|Walmart Labs,Zoho,Infosys,Netflix,Adobe,Microsoft,Oracle,Visa,Bloomberg,Amazon,Cisco,Nvidia,Qualcomm,Google,Goldman Sachs,Zomato,Morgan Stanley,Tesla,Swiggy,Apple,Salesforce,PayPal,Media.net,Atlassian,Meta|Asked by 10+ companies
two-sum|Two Sum|Easy|arrays-hashing|array,hash-table|Adobe,Amazon,Bloomberg,Google,Infosys,Microsoft,Apple,Oracle,Morgan Stanley,Zoho,Nvidia,Visa,Meta,Qualcomm,Flipkart,Walmart Labs,Goldman Sachs,Airbnb,Intuit,Tesla,Samsung,Cisco,Snowflake,PayPal,Atlassian|Asked by 10+ companies
number-of-islands|Number of Islands|Medium|graphs|array,depth-first-search,breadth-first-search,union-find|Walmart Labs,Amazon,Oracle,Tesla,Bloomberg,Qualcomm,Apple,Uber,Goldman Sachs,Microsoft,Nvidia,Zomato,LinkedIn,Zoho,Salesforce,Google,Samsung,PayPal,Visa,Cisco,Infosys,Adobe,Intuit|Asked by 10+ companies
best-time-to-buy-and-sell-stock|Best Time to Buy and Sell Stock|Easy|dynamic-programming|array,dynamic-programming|Morgan Stanley,Tesla,Nvidia,Infosys,Apple,Microsoft,Amazon,Bloomberg,Google,Swiggy,Zoho,Visa,Goldman Sachs,Uber,Meta,Atlassian,PayPal,Media.net,Cisco,Adobe,Oracle,Flipkart|Asked by 10+ companies
trapping-rain-water|Trapping Rain Water|Hard|dynamic-programming|array,two-pointers,dynamic-programming,stack|Goldman Sachs,Amazon,Samsung,Walmart Labs,Google,Microsoft,Zoho,Snowflake,Airbnb,Bloomberg,Tesla,Swiggy,Qualcomm,Flipkart,Nvidia,Visa,Media.net,PhonePe,Infosys,Apple,DE Shaw,Adobe|Asked by 10+ companies
valid-parentheses|Valid Parentheses|Easy|stacks-queues|string,stack,bracket-sequences|Intuit,Walmart Labs,Zoho,Bloomberg,Nvidia,LinkedIn,Oracle,Qualcomm,Google,Infosys,Tesla,Apple,Microsoft,Amazon,Visa,Airbnb,Cisco,Meta,PayPal,Adobe,DE Shaw,PhonePe|Asked by 10+ companies
group-anagrams|Group Anagrams|Medium|sorting|array,hash-table,string,sorting|Adobe,Oracle,Amazon,Nvidia,Zoho,Walmart Labs,Apple,Goldman Sachs,Visa,Microsoft,Morgan Stanley,Salesforce,Infosys,PayPal,Bloomberg,Intuit,PhonePe,Google,Uber,Cisco,Atlassian|Asked by 10+ companies
maximum-subarray|Maximum Subarray|Medium|dynamic-programming|array,divide-and-conquer,dynamic-programming|Infosys,LinkedIn,Zomato,Microsoft,Nvidia,Cisco,Tesla,Goldman Sachs,Google,Oracle,Amazon,Apple,Swiggy,Visa,Media.net,Atlassian,Bloomberg,Walmart Labs,Samsung,PayPal|Asked by 10+ companies
3sum|3Sum|Medium|two-pointers|array,two-pointers,sorting|Google,Visa,Amazon,Bloomberg,Microsoft,Adobe,Tesla,Walmart Labs,Oracle,Qualcomm,Morgan Stanley,Infosys,Cisco,Samsung,Zoho,Nvidia,Meta,Apple,PhonePe,Flipkart|Asked by 10+ companies
longest-palindromic-substring|Longest Palindromic Substring|Medium|dynamic-programming|two-pointers,string,dynamic-programming,manacher|Cisco,Microsoft,Amazon,Bloomberg,Google,Infosys,PhonePe,Adobe,Oracle,Visa,Swiggy,Zoho,Walmart Labs,Goldman Sachs,Morgan Stanley,Flipkart|Asked by 10+ companies
median-of-two-sorted-arrays|Median of Two Sorted Arrays|Hard|binary-search|array,binary-search,divide-and-conquer|Goldman Sachs,Google,Microsoft,Adobe,Amazon,Bloomberg,Qualcomm,Apple,Tesla,Samsung,DE Shaw,Walmart Labs,Meta,Zoho|Asked by 10+ companies
top-k-frequent-elements|Top K Frequent Elements|Medium|heaps|array,hash-table,divide-and-conquer,sorting|Oracle,Apple,Tesla,Netflix,Nvidia,Meta,Amazon,Atlassian,Snowflake,Walmart Labs,Goldman Sachs,Google,PayPal,Visa|Asked by 10+ companies
search-in-rotated-sorted-array|Search in Rotated Sorted Array|Medium|binary-search|array,binary-search|Walmart Labs,Oracle,Nvidia,Goldman Sachs,LinkedIn,Amazon,Microsoft,Flipkart,PayPal,Zoho,Bloomberg,Samsung,Google,Uber|Asked by 10+ companies
spiral-matrix|Spiral Matrix|Medium|arrays-hashing|array,matrix,simulation|Zoho,Cisco,Apple,Oracle,Morgan Stanley,Microsoft,Uber,Google,Visa,Amazon,PayPal,Walmart Labs,Flipkart|Asked by 10+ companies
container-with-most-water|Container With Most Water|Medium|two-pointers|array,two-pointers,greedy|Flipkart,Goldman Sachs,Google,Infosys,Amazon,Walmart Labs,Bloomberg,Oracle,Tesla,Zoho,Microsoft,Nvidia,Qualcomm|Asked by 10+ companies
merge-k-sorted-lists|Merge k Sorted Lists|Hard|linked-list|linked-list,divide-and-conquer,heap-priority-queue,merge-sort|Nvidia,Oracle,Amazon,Snowflake,Airbnb,Apple,Microsoft,Samsung,Meta,Walmart Labs,Qualcomm,Uber,Flipkart|Asked by 10+ companies
generate-parentheses|Generate Parentheses|Medium|dynamic-programming|string,dynamic-programming,backtracking,bracket-sequences|Walmart Labs,Zoho,Amazon,Google,Morgan Stanley,Microsoft,Oracle,Intuit,Samsung,Bloomberg,Qualcomm,Flipkart|Asked by 10+ companies
longest-common-prefix|Longest Common Prefix|Easy|arrays-hashing|array,string,trie|Google,Apple,Bloomberg,Microsoft,Amazon,Infosys,Zoho,Meta,Qualcomm,Adobe,Walmart Labs,PhonePe|Asked by 10+ companies
merge-sorted-array|Merge Sorted Array|Easy|two-pointers|array,two-pointers,sorting|Swiggy,Google,Meta,Microsoft,Bloomberg,Amazon,Zoho,Cisco,Qualcomm,Nvidia,Samsung,Apple|Asked by 10+ companies
add-two-numbers|Add Two Numbers|Medium|linked-list|linked-list,math,recursion|Google,Microsoft,Bloomberg,Adobe,Amazon,Airbnb,Cisco,Meta,Media.net,Nvidia,Zoho|Asked by 10+ companies
house-robber|House Robber|Medium|dynamic-programming|array,dynamic-programming|Cisco,Infosys,PhonePe,Airbnb,Amazon,Intuit,Nvidia,Walmart Labs,PayPal,Google,Microsoft|Asked by 10+ companies
subarray-sum-equals-k|Subarray Sum Equals K|Medium|arrays-hashing|array,hash-table,prefix-sum|Infosys,Meta,Microsoft,Amazon,Google,Bloomberg,Nvidia,Apple,PayPal,Visa,Zoho|Asked by 10+ companies
climbing-stairs|Climbing Stairs|Easy|dynamic-programming|math,dynamic-programming,memoization|Adobe,Zoho,Infosys,Qualcomm,Intuit,Google,Microsoft,Media.net,Amazon,Bloomberg,Apple|Asked by 10+ companies
longest-consecutive-sequence|Longest Consecutive Sequence|Medium|arrays-hashing|array,hash-table,union-find|Google,Amazon,Tesla,Bloomberg,Walmart Labs,Swiggy,Microsoft,Oracle,Atlassian,Cisco,PayPal|Asked by 10+ companies
rotate-image|Rotate Image|Medium|arrays-hashing|array,math,matrix|Cisco,Qualcomm,Nvidia,Apple,Zoho,Microsoft,Tesla,Samsung,Bloomberg,Visa|Asked by 10+ companies
move-zeroes|Move Zeroes|Easy|two-pointers|array,two-pointers|Qualcomm,Infosys,Zomato,Zoho,Microsoft,Google,Bloomberg,Nvidia,Apple,Cisco|Asked by 10+ companies
next-permutation|Next Permutation|Medium|two-pointers|array,two-pointers|Microsoft,Meta,Google,Infosys,Bloomberg,Flipkart,Intuit,Adobe,Amazon,Samsung|Asked by 10+ companies
course-schedule-ii|Course Schedule II|Medium|graphs|depth-first-search,breadth-first-search,graph-theory,topological-sort|Netflix,Snowflake,Apple,Salesforce,Uber,Qualcomm,Intuit,Amazon,Walmart Labs|Asked by 5 to 9 companies
reverse-linked-list|Reverse Linked List|Easy|linked-list|linked-list,recursion|Qualcomm,Apple,Adobe,Oracle,Microsoft,Google,Cisco,Visa,Bloomberg|Asked by 5 to 9 companies
course-schedule|Course Schedule|Medium|graphs|depth-first-search,breadth-first-search,graph-theory,topological-sort|Swiggy,Apple,Amazon,Snowflake,Zomato,Tesla,Flipkart,Uber,Oracle|Asked by 5 to 9 companies
letter-combinations-of-a-phone-number|Letter Combinations of a Phone Number|Medium|recursion-backtracking|hash-table,string,backtracking|DE Shaw,Tesla,LinkedIn,Uber,Zoho,Amazon,Google,Microsoft,Cisco|Asked by 5 to 9 companies
word-search|Word Search|Medium|recursion-backtracking|array,string,backtracking,depth-first-search|Netflix,Atlassian,PayPal,Uber,Bloomberg,Morgan Stanley,Amazon,Cisco,Walmart Labs|Asked by 5 to 9 companies
koko-eating-bananas|Koko Eating Bananas|Medium|binary-search|array,binary-search|Amazon,Swiggy,Netflix,Flipkart,Oracle,Atlassian,Google,Microsoft,Adobe|Asked by 5 to 9 companies
kth-largest-element-in-an-array|Kth Largest Element in an Array|Medium|heaps|array,divide-and-conquer,sorting,heap-priority-queue|Meta,Apple,Morgan Stanley,Flipkart,Goldman Sachs,Qualcomm,LinkedIn,Microsoft|Asked by 5 to 9 companies
majority-element|Majority Element|Easy|sorting|array,hash-table,divide-and-conquer,sorting|Adobe,Qualcomm,Google,Bloomberg,Microsoft,Amazon,Morgan Stanley,DE Shaw|Asked by 5 to 9 companies
meeting-rooms-ii|Meeting Rooms II|Medium|heaps|array,two-pointers,greedy,sorting|Atlassian,Netflix,Oracle,Apple,Google,Bloomberg,Cisco,Uber|Asked by 5 to 9 companies
product-of-array-except-self|Product of Array Except Self|Medium|arrays-hashing|array,prefix-sum|PayPal,Uber,Apple,Amazon,Microsoft,Nvidia,Zoho,Goldman Sachs|Asked by 5 to 9 companies
merge-two-sorted-lists|Merge Two Sorted Lists|Easy|linked-list|linked-list,recursion|Bloomberg,Google,Qualcomm,Microsoft,Snowflake,Amazon,Apple,Visa|Asked by 5 to 9 companies
palindrome-number|Palindrome Number|Easy|arrays-hashing|math|Google,Infosys,Qualcomm,Microsoft,Morgan Stanley,Bloomberg,Amazon|Asked by 5 to 9 companies
lowest-common-ancestor-of-a-binary-tree|Lowest Common Ancestor of a Binary Tree|Medium|trees|tree,depth-first-search,binary-tree,binary-lifting|Atlassian,Meta,Amazon,LinkedIn,Apple,Intuit,Cisco|Asked by 5 to 9 companies
insert-delete-getrandom-o1|Insert Delete GetRandom O(1)|Medium|arrays-hashing|array,hash-table,math,design|Bloomberg,LinkedIn,Uber,Apple,DE Shaw,Cisco,Snowflake|Asked by 5 to 9 companies
edit-distance|Edit Distance|Medium|dynamic-programming|string,dynamic-programming|Swiggy,Cisco,Flipkart,Infosys,Qualcomm,Zoho,Samsung|Asked by 5 to 9 companies
remove-duplicates-from-sorted-array|Remove Duplicates from Sorted Array|Easy|two-pointers|array,two-pointers|Microsoft,Google,Bloomberg,Morgan Stanley,Cisco,Amazon,Meta|Asked by 5 to 9 companies
sort-colors|Sort Colors|Medium|two-pointers|array,two-pointers,sorting,quicksort|Morgan Stanley,Swiggy,Microsoft,Walmart Labs,Nvidia,Samsung,Visa|Asked by 5 to 9 companies
valid-anagram|Valid Anagram|Easy|sorting|hash-table,string,sorting|Infosys,Bloomberg,Oracle,Amazon,Microsoft,Google,Nvidia|Asked by 5 to 9 companies
find-median-from-data-stream|Find Median from Data Stream|Hard|heaps|two-pointers,design,sorting,heap-priority-queue|Intuit,Flipkart,Oracle,PayPal,Apple,Walmart Labs,Amazon|Asked by 5 to 9 companies
asteroid-collision|Asteroid Collision|Medium|stacks-queues|array,stack,simulation|Oracle,Salesforce,Flipkart,PayPal,PhonePe,DE Shaw,Nvidia|Asked by 5 to 9 companies
decode-string|Decode String|Medium|stacks-queues|string,stack,recursion|Zoho,Bloomberg,Oracle,Cisco,Nvidia,Google|Asked by 5 to 9 companies
minimum-window-substring|Minimum Window Substring|Hard|sliding-window|hash-table,string,sliding-window|Snowflake,LinkedIn,Swiggy,Adobe,Meta,Uber|Asked by 5 to 9 companies
rotting-oranges|Rotting Oranges|Medium|graphs|array,breadth-first-search,matrix|Flipkart,Amazon,Samsung,Zoho,Intuit,Oracle|Asked by 5 to 9 companies
maximum-product-subarray|Maximum Product Subarray|Medium|dynamic-programming|array,dynamic-programming|LinkedIn,Morgan Stanley,Swiggy,DE Shaw,Adobe,Qualcomm|Asked by 5 to 9 companies
valid-palindrome|Valid Palindrome|Easy|two-pointers|two-pointers,string|Apple,Meta,Cisco,Intuit,Bloomberg,Microsoft|Asked by 5 to 9 companies
happy-number|Happy Number|Easy|two-pointers|hash-table,math,two-pointers,floyd-s-cycle-finding-algorithm|Snowflake,Swiggy,Cisco,Airbnb,Tesla|Asked by 5 to 9 companies
lfu-cache|LFU Cache|Hard|linked-list|hash-table,linked-list,design,doubly-linked-list|Salesforce,Oracle,Netflix,PayPal,Walmart Labs|Asked by 5 to 9 companies
sliding-window-maximum|Sliding Window Maximum|Hard|heaps|array,queue,sliding-window,heap-priority-queue|Oracle,DE Shaw,Nvidia,Amazon,Goldman Sachs|Asked by 5 to 9 companies
word-ladder|Word Ladder|Hard|graphs|hash-table,string,breadth-first-search,bidirectional-search|LinkedIn,Tesla,Apple,Amazon,Flipkart|Asked by 5 to 9 companies
word-break|Word Break|Medium|dynamic-programming|array,hash-table,string,dynamic-programming|Walmart Labs,Intuit,Netflix,Uber,Apple|Asked by 5 to 9 companies
copy-list-with-random-pointer|Copy List with Random Pointer|Medium|linked-list|hash-table,linked-list|Morgan Stanley,Nvidia,Amazon,Meta,Snowflake|Asked by 5 to 9 companies
find-peak-element|Find Peak Element|Medium|binary-search|array,binary-search|Meta,Netflix,Samsung,Microsoft,PayPal|Asked by 5 to 9 companies
find-first-and-last-position-of-element-in-sorted-array|Find First and Last Position of Element in Sorted Array|Medium|binary-search|array,binary-search|LinkedIn,Apple,Atlassian,Meta,Bloomberg|Asked by 5 to 9 companies
coin-change|Coin Change|Medium|dynamic-programming|array,dynamic-programming,breadth-first-search,knapsack-problem|Intuit,PayPal,Walmart Labs,Morgan Stanley,Amazon|Asked by 5 to 9 companies
reverse-integer|Reverse Integer|Medium|arrays-hashing|math|Google,Bloomberg,Apple,Microsoft,Amazon|Asked by 5 to 9 companies
roman-to-integer|Roman to Integer|Easy|arrays-hashing|hash-table,math,string|Google,Microsoft,Bloomberg,Oracle,Zoho|Asked by 5 to 9 companies
longest-increasing-subsequence|Longest Increasing Subsequence|Medium|dynamic-programming|array,binary-search,dynamic-programming,longest-increasing-subsequence|Samsung,PayPal,Intuit,Morgan Stanley|Asked by 2 to 4 companies
text-justification|Text Justification|Hard|arrays-hashing|array,string,simulation|Airbnb,Visa,Atlassian,Uber|Asked by 2 to 4 companies
trapping-rain-water-ii|Trapping Rain Water II|Hard|graphs|array,breadth-first-search,heap-priority-queue,matrix|Media.net,Walmart Labs,Flipkart,Samsung|Asked by 2 to 4 companies
maximum-profit-in-job-scheduling|Maximum Profit in Job Scheduling|Hard|dynamic-programming|array,binary-search,dynamic-programming,sorting|Airbnb,PhonePe,Snowflake,Swiggy|Asked by 2 to 4 companies
string-compression|String Compression|Medium|two-pointers|two-pointers,string|Salesforce,Goldman Sachs,Nvidia,Apple|Asked by 2 to 4 companies
time-based-key-value-store|Time Based Key-Value Store|Medium|binary-search|hash-table,string,binary-search,design|Netflix,Apple,Snowflake,Oracle|Asked by 2 to 4 companies
word-search-ii|Word Search II|Hard|recursion-backtracking|array,string,backtracking,trie|Cisco,Snowflake,Uber,Airbnb|Asked by 2 to 4 companies
basic-calculator-ii|Basic Calculator II|Medium|stacks-queues|math,string,stack|Tesla,Meta,Airbnb,Apple|Asked by 2 to 4 companies
rotate-array|Rotate Array|Medium|two-pointers|array,math,two-pointers|Apple,Microsoft,Samsung,Bloomberg|Asked by 2 to 4 companies
subarray-product-less-than-k|Subarray Product Less Than K|Medium|sliding-window|array,binary-search,sliding-window,prefix-sum|Salesforce,Apple,Samsung,Airbnb|Asked by 2 to 4 companies
maximal-square|Maximal Square|Medium|dynamic-programming|array,dynamic-programming,matrix|PayPal,Zomato,PhonePe,Airbnb|Asked by 2 to 4 companies
daily-temperatures|Daily Temperatures|Medium|stacks-queues|array,stack,monotonic-stack|Zoho,Swiggy,Morgan Stanley,Intuit|Asked by 2 to 4 companies
random-pick-with-weight|Random Pick with Weight|Medium|binary-search|array,math,binary-search,prefix-sum|Meta,Uber,LinkedIn,PayPal|Asked by 2 to 4 companies
single-element-in-a-sorted-array|Single Element in a Sorted Array|Medium|binary-search|array,binary-search|Zomato,Microsoft,Zoho,Snowflake|Asked by 2 to 4 companies
valid-sudoku|Valid Sudoku|Medium|arrays-hashing|array,hash-table,matrix|Apple,Uber,PayPal,Zoho|Asked by 2 to 4 companies
first-missing-positive|First Missing Positive|Hard|arrays-hashing|array,hash-table|Zomato,Netflix,Swiggy,Tesla|Asked by 2 to 4 companies
simplify-path|Simplify Path|Medium|stacks-queues|string,stack|Visa,Meta,Snowflake,Oracle|Asked by 2 to 4 companies
reverse-bits|Reverse Bits|Easy|arrays-hashing|divide-and-conquer,bit-manipulation|Nvidia,Qualcomm,Airbnb,Apple|Asked by 2 to 4 companies
permutations|Permutations|Medium|recursion-backtracking|array,backtracking|Zomato,Qualcomm,Samsung,LinkedIn|Asked by 2 to 4 companies
russian-doll-envelopes|Russian Doll Envelopes|Hard|dynamic-programming|array,binary-search,dynamic-programming,sorting|Media.net,Atlassian,Zomato,Intuit|Asked by 2 to 4 companies
min-stack|Min Stack|Medium|stacks-queues|stack,design|Oracle,Bloomberg,Apple,Snowflake|Asked by 2 to 4 companies
jump-game|Jump Game|Medium|dynamic-programming|array,dynamic-programming,greedy|Morgan Stanley,Amazon,Zoho,Adobe|Asked by 2 to 4 companies
maximum-number-of-events-that-can-be-attended|Maximum Number of Events That Can Be Attended|Medium|heaps|array,greedy,sorting,heap-priority-queue|Visa,Snowflake,PayPal,Oracle|Asked by 2 to 4 companies
single-number|Single Number|Easy|arrays-hashing|array,bit-manipulation|Airbnb,Qualcomm,Bloomberg,Google|Asked by 2 to 4 companies
minimum-operations-to-reduce-an-integer-to-0|Minimum Operations to Reduce an Integer to 0|Medium|dynamic-programming|dynamic-programming,greedy,bit-manipulation|Salesforce,Nvidia,Uber|Asked by 2 to 4 companies
reverse-nodes-in-k-group|Reverse Nodes in k-Group|Hard|linked-list|linked-list,recursion|Qualcomm,Cisco,Microsoft|Asked by 2 to 4 companies
special-binary-string|Special Binary String|Hard|sorting|string,divide-and-conquer,sorting|Nvidia,Adobe,Salesforce|Asked by 2 to 4 companies
zigzag-conversion|Zigzag Conversion|Medium|arrays-hashing|string|PayPal,Zoho,Oracle|Asked by 2 to 4 companies
first-unique-character-in-a-string|First Unique Character in a String|Easy|stacks-queues|hash-table,string,queue,counting|Goldman Sachs,Morgan Stanley,Walmart Labs|Asked by 2 to 4 companies
reorganize-string|Reorganize String|Medium|heaps|hash-table,string,greedy,sorting|Tesla,Amazon,DE Shaw|Asked by 2 to 4 companies
design-hit-counter|Design Hit Counter|Medium|binary-search|array,binary-search,design,queue|Apple,Uber,Snowflake|Asked by 2 to 4 companies
gas-station|Gas Station|Medium|greedy|array,greedy|Infosys,Flipkart,PhonePe|Asked by 2 to 4 companies
reconstruct-itinerary|Reconstruct Itinerary|Hard|heaps|array,string,depth-first-search,graph-theory|Netflix,Flipkart,PhonePe|Asked by 2 to 4 companies
design-circular-queue|Design Circular Queue|Medium|linked-list|array,linked-list,design,queue|Tesla,Qualcomm,Apple|Asked by 2 to 4 companies
logger-rate-limiter|Logger Rate Limiter|Easy|arrays-hashing|hash-table,design,data-stream|Netflix,Atlassian,Tesla|Asked by 2 to 4 companies
lowest-common-ancestor-of-a-binary-tree-iii|Lowest Common Ancestor of a Binary Tree III|Medium|trees|hash-table,two-pointers,tree,binary-tree|Meta,LinkedIn,Atlassian|Asked by 2 to 4 companies
delete-and-earn|Delete and Earn|Medium|dynamic-programming|array,hash-table,dynamic-programming|Morgan Stanley,Walmart Labs,Salesforce|Asked by 2 to 4 companies
furthest-building-you-can-reach|Furthest Building You Can Reach|Medium|heaps|array,greedy,heap-priority-queue|Media.net,DE Shaw,PhonePe|Asked by 2 to 4 companies
remove-all-adjacent-duplicates-in-string-ii|Remove All Adjacent Duplicates in String II|Medium|stacks-queues|string,stack|Oracle,Goldman Sachs,Morgan Stanley|Asked by 2 to 4 companies
string-to-integer-atoi|String to Integer (atoi)|Medium|arrays-hashing|string|Netflix,Qualcomm,Nvidia|Asked by 2 to 4 companies
largest-rectangle-in-histogram|Largest Rectangle in Histogram|Hard|stacks-queues|array,stack,monotonic-stack,range-minimum-maximum-query|Flipkart,Visa,Google|Asked by 2 to 4 companies
powx-n|Pow(x, n)|Medium|arrays-hashing|math,recursion|Meta,LinkedIn,Qualcomm|Asked by 2 to 4 companies
cheapest-flights-within-k-stops|Cheapest Flights Within K Stops|Medium|dynamic-programming|dynamic-programming,depth-first-search,breadth-first-search,graph-theory|Flipkart,Airbnb,Intuit|Asked by 2 to 4 companies
evaluate-division|Evaluate Division|Medium|graphs|array,string,depth-first-search,breadth-first-search|Uber,Tesla,PhonePe|Asked by 2 to 4 companies
fruit-into-baskets|Fruit Into Baskets|Medium|sliding-window|array,hash-table,sliding-window|Netflix,Amazon,Adobe|Asked by 2 to 4 companies
combination-sum|Combination Sum|Medium|recursion-backtracking|array,backtracking|Zomato,Airbnb,Walmart Labs|Asked by 2 to 4 companies
making-a-large-island|Making A Large Island|Hard|graphs|array,depth-first-search,breadth-first-search,union-find|Uber,Media.net,Meta|Asked by 2 to 4 companies
jump-game-ii|Jump Game II|Medium|dynamic-programming|array,dynamic-programming,greedy|PhonePe,Atlassian,Zoho|Asked by 2 to 4 companies
linked-list-cycle|Linked List Cycle|Easy|linked-list|hash-table,linked-list,two-pointers,floyd-s-cycle-finding-algorithm|Qualcomm,Cisco,Nvidia|Asked by 2 to 4 companies
snapshot-array|Snapshot Array|Medium|binary-search|array,hash-table,binary-search,design|Netflix,Apple,Snowflake|Asked by 2 to 4 companies
pascals-triangle|Pascal's Triangle|Easy|dynamic-programming|array,dynamic-programming|Goldman Sachs,Google,Bloomberg|Asked by 2 to 4 companies
palindromic-substrings|Palindromic Substrings|Medium|dynamic-programming|two-pointers,string,dynamic-programming|Intuit,Salesforce,PayPal|Asked by 2 to 4 companies
reverse-words-in-a-string|Reverse Words in a String|Medium|two-pointers|two-pointers,string|Apple,Nvidia,Cisco|Asked by 2 to 4 companies
bus-routes|Bus Routes|Hard|graphs|array,hash-table,breadth-first-search|Uber,PhonePe|Asked by 2 to 4 companies
collect-coins-in-a-tree|Collect Coins in a Tree|Hard|trees|array,tree,graph-theory,topological-sort|Cisco,PhonePe|Asked by 2 to 4 companies
max-stack|Max Stack|Hard|linked-list|linked-list,stack,design,doubly-linked-list|LinkedIn,Walmart Labs|Asked by 2 to 4 companies
most-stones-removed-with-same-row-or-column|Most Stones Removed with Same Row or Column|Medium|arrays-hashing|hash-table,depth-first-search,union-find,graph-theory|PhonePe,Media.net|Asked by 2 to 4 companies
alien-dictionary|Alien Dictionary|Hard|graphs|array,string,depth-first-search,breadth-first-search|Uber,Airbnb|Asked by 2 to 4 companies
burst-balloons|Burst Balloons|Hard|dynamic-programming|array,dynamic-programming|Samsung,PhonePe|Asked by 2 to 4 companies
distinct-subsequences|Distinct Subsequences|Hard|dynamic-programming|string,dynamic-programming|Swiggy,Salesforce|Asked by 2 to 4 companies
maximum-points-you-can-obtain-from-cards|Maximum Points You Can Obtain from Cards|Medium|sliding-window|array,sliding-window,prefix-sum|Flipkart,PhonePe|Asked by 2 to 4 companies
minimum-absolute-difference|Minimum Absolute Difference|Easy|sorting|array,sorting|PayPal,Oracle|Asked by 2 to 4 companies
all-oone-data-structure|All O’one Data Structure|Hard|linked-list|hash-table,linked-list,design,doubly-linked-list|Atlassian,LinkedIn|Asked by 2 to 4 companies
design-in-memory-file-system|Design In-Memory File System|Hard|sorting|hash-table,string,design,trie|Snowflake,Uber|Asked by 2 to 4 companies
longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit|Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit|Medium|heaps|array,queue,sliding-window,heap-priority-queue|Uber,PhonePe|Asked by 2 to 4 companies
max-consecutive-ones-iii|Max Consecutive Ones III|Medium|sliding-window|array,binary-search,sliding-window,prefix-sum|LinkedIn,Meta|Asked by 2 to 4 companies
maximum-product-of-three-numbers|Maximum Product of Three Numbers|Easy|sorting|array,math,sorting|Intuit,Salesforce|Asked by 2 to 4 companies
minimum-number-of-taps-to-open-to-water-a-garden|Minimum Number of Taps to Open to Water a Garden|Hard|dynamic-programming|array,dynamic-programming,greedy|DE Shaw,Morgan Stanley|Asked by 2 to 4 companies
time-needed-to-rearrange-a-binary-string|Time Needed to Rearrange a Binary String|Medium|dynamic-programming|string,dynamic-programming,simulation|Salesforce,PayPal|Asked by 2 to 4 companies
contains-duplicate-iii|Contains Duplicate III|Hard|sliding-window|array,sliding-window,sorting,bucket-sort|Netflix,Airbnb|Asked by 2 to 4 companies
count-vowel-strings-in-ranges|Count Vowel Strings in Ranges|Medium|arrays-hashing|array,string,prefix-sum|PayPal,Atlassian|Asked by 2 to 4 companies
next-greater-element-i|Next Greater Element I|Easy|stacks-queues|array,hash-table,stack,monotonic-stack|Swiggy,Flipkart|Asked by 2 to 4 companies
rotating-the-box|Rotating the Box|Medium|two-pointers|array,two-pointers,matrix|Visa,Uber|Asked by 2 to 4 companies
intersection-of-two-linked-lists|Intersection of Two Linked Lists|Easy|linked-list|hash-table,linked-list,two-pointers|Airbnb,Samsung|Asked by 2 to 4 companies
nested-list-weight-sum|Nested List Weight Sum|Medium|graphs|depth-first-search,breadth-first-search|LinkedIn,Meta|Asked by 2 to 4 companies
power-grid-maintenance|Power Grid Maintenance|Medium|graphs|array,hash-table,depth-first-search,breadth-first-search|Cisco,Salesforce|Asked by 2 to 4 companies
simple-bank-system|Simple Bank System|Medium|arrays-hashing|array,hash-table,design,simulation|PhonePe,Airbnb|Asked by 2 to 4 companies
smallest-string-with-swaps|Smallest String With Swaps|Medium|graphs|array,hash-table,string,depth-first-search|PhonePe,PayPal|Asked by 2 to 4 companies
find-the-original-array-of-prefix-xor|Find The Original Array of Prefix Xor|Medium|arrays-hashing|array,bit-manipulation|Morgan Stanley,Nvidia|Asked by 2 to 4 companies
find-the-width-of-columns-of-a-grid|Find the Width of Columns of a Grid|Easy|arrays-hashing|array,matrix|Atlassian,Samsung|Asked by 2 to 4 companies
minimum-number-of-days-to-make-m-bouquets|Minimum Number of Days to Make m Bouquets|Medium|binary-search|array,binary-search|PhonePe,Flipkart|Asked by 2 to 4 companies
parallel-courses|Parallel Courses|Medium|graphs|graph-theory,topological-sort,directed-acyclic-graph|Netflix,Snowflake|Asked by 2 to 4 companies
restore-ip-addresses|Restore IP Addresses|Medium|recursion-backtracking|string,backtracking|Nvidia,Adobe|Asked by 2 to 4 companies
last-stone-weight|Last Stone Weight|Easy|heaps|array,heap-priority-queue|Nvidia,PayPal|Asked by 2 to 4 companies
can-place-flowers|Can Place Flowers|Easy|greedy|array,greedy|LinkedIn,Atlassian|Asked by 2 to 4 companies
contains-duplicate-ii|Contains Duplicate II|Easy|sliding-window|array,hash-table,sliding-window|Airbnb,Netflix|Asked by 2 to 4 companies
integer-to-roman|Integer to Roman|Medium|arrays-hashing|hash-table,math,string|Swiggy,Adobe|Asked by 2 to 4 companies
minimum-edge-reversals-so-every-node-is-reachable|Minimum Edge Reversals So Every Node Is Reachable|Hard|dynamic-programming|dynamic-programming,depth-first-search,breadth-first-search,graph-theory|Uber,PhonePe|Asked by 2 to 4 companies
divide-intervals-into-minimum-number-of-groups|Divide Intervals Into Minimum Number of Groups|Medium|heaps|array,two-pointers,greedy,sorting|Walmart Labs,Adobe|Asked by 2 to 4 companies
block-placement-queries|Block Placement Queries|Hard|binary-search|array,binary-search,binary-indexed-tree,segment-tree|Visa,Uber|Asked by 2 to 4 companies
minimum-limit-of-balls-in-a-bag|Minimum Limit of Balls in a Bag|Medium|binary-search|array,binary-search|Flipkart,Intuit|Asked by 2 to 4 companies
contains-duplicate|Contains Duplicate|Easy|sorting|array,hash-table,sorting|Netflix,Airbnb|Asked by 2 to 4 companies
make-lexicographically-smallest-array-by-swapping-elements|Make Lexicographically Smallest Array by Swapping Elements|Medium|sorting|array,union-find,sorting|Atlassian,PhonePe|Asked by 2 to 4 companies
binary-tree-right-side-view|Binary Tree Right Side View|Medium|trees|tree,depth-first-search,breadth-first-search,binary-tree|Meta,Oracle|Asked by 2 to 4 companies
max-area-of-island|Max Area of Island|Medium|graphs|array,depth-first-search,breadth-first-search,union-find|Intuit,Snowflake|Asked by 2 to 4 companies
merge-strings-alternately|Merge Strings Alternately|Easy|two-pointers|two-pointers,string|Google,Microsoft|Asked by 2 to 4 companies
snakes-and-ladders|Snakes and Ladders|Medium|graphs|array,breadth-first-search,matrix|Zomato,Tesla|Asked by 2 to 4 companies
count-array-pairs-divisible-by-k|Count Array Pairs Divisible by K|Hard|arrays-hashing|array,hash-table,math,counting|PayPal,Qualcomm|Asked by 2 to 4 companies
fizz-buzz|Fizz Buzz|Easy|arrays-hashing|math,string,simulation|Nvidia,Cisco|Asked by 2 to 4 companies
employee-free-time|Employee Free Time|Hard|heaps|array,sweep-line,sorting,heap-priority-queue|Airbnb,Intuit|Asked by 2 to 4 companies
isomorphic-strings|Isomorphic Strings|Easy|arrays-hashing|hash-table,string|Zomato,LinkedIn|Asked by 2 to 4 companies
regular-expression-matching|Regular Expression Matching|Hard|dynamic-programming|string,dynamic-programming,recursion|Zoho,Airbnb|Asked by 2 to 4 companies
longest-palindromic-subsequence|Longest Palindromic Subsequence|Medium|dynamic-programming|string,dynamic-programming|Goldman Sachs,LinkedIn|Asked by 2 to 4 companies
power-of-two|Power of Two|Easy|arrays-hashing|math,bit-manipulation,recursion|Qualcomm,Nvidia|Asked by 2 to 4 companies
shortest-bridge|Shortest Bridge|Medium|graphs|array,depth-first-search,breadth-first-search,matrix|Tesla,Uber|Asked by 2 to 4 companies
best-time-to-buy-and-sell-stock-ii|Best Time to Buy and Sell Stock II|Medium|dynamic-programming|array,dynamic-programming,greedy|Apple,Goldman Sachs|Asked by 2 to 4 companies
maximum-segment-sum-after-removals|Maximum Segment Sum After Removals|Hard|arrays-hashing|array,union-find,prefix-sum,ordered-set|Media.net,Infosys|Asked by 2 to 4 companies
remove-nth-node-from-end-of-list|Remove Nth Node From End of List|Medium|linked-list|linked-list,two-pointers|Qualcomm,Morgan Stanley|Asked by 2 to 4 companies
count-the-number-of-fair-pairs|Count the Number of Fair Pairs|Medium|binary-search|array,two-pointers,binary-search,sorting|Salesforce,Qualcomm|Asked by 2 to 4 companies
k-closest-points-to-origin|K Closest Points to Origin|Medium|heaps|array,math,divide-and-conquer,geometry|Swiggy,Meta|Asked by 2 to 4 companies
kth-smallest-number-in-multiplication-table|Kth Smallest Number in Multiplication Table|Hard|binary-search|math,binary-search|Media.net,DE Shaw|Asked by 2 to 4 companies
longest-valid-parentheses|Longest Valid Parentheses|Hard|dynamic-programming|string,dynamic-programming,stack,bracket-sequences|Zoho,Visa|Asked by 2 to 4 companies
maximum-depth-of-binary-tree|Maximum Depth of Binary Tree|Easy|trees|tree,depth-first-search,breadth-first-search,binary-tree|LinkedIn,Qualcomm|Asked by 2 to 4 companies
design-authentication-manager|Design Authentication Manager|Medium|linked-list|hash-table,linked-list,design,doubly-linked-list|Atlassian,Oracle|Asked by 2 to 4 companies
find-the-safest-path-in-a-grid|Find the Safest Path in a Grid|Medium|graphs|array,binary-search,breadth-first-search,union-find|Zomato,Intuit|Asked by 2 to 4 companies
queue-reconstruction-by-height|Queue Reconstruction by Height|Medium|sorting|array,binary-indexed-tree,segment-tree,sorting|PhonePe,Media.net|Asked by 2 to 4 companies
sum-of-subarray-minimums|Sum of Subarray Minimums|Medium|dynamic-programming|array,dynamic-programming,stack,monotonic-stack|Flipkart,Morgan Stanley|Asked by 2 to 4 companies
dot-product-of-two-sparse-vectors|Dot Product of Two Sparse Vectors|Medium|two-pointers|array,hash-table,two-pointers,design|Meta,Nvidia|Asked by 2 to 4 companies
maximum-xor-product|Maximum Xor Product|Medium|greedy|math,greedy,bit-manipulation|Atlassian,Zomato|Asked by 2 to 4 companies
unique-paths|Unique Paths|Medium|dynamic-programming|math,dynamic-programming,combinatorics|Flipkart,Qualcomm|Asked by 2 to 4 companies
max-points-on-a-line|Max Points on a Line|Hard|arrays-hashing|array,hash-table,math,geometry|Cisco,LinkedIn|Asked by 2 to 4 companies
serialize-and-deserialize-binary-tree|Serialize and Deserialize Binary Tree|Hard|trees|string,tree,depth-first-search,breadth-first-search|LinkedIn,Uber|Asked by 2 to 4 companies
exclusive-time-of-functions|Exclusive Time of Functions|Medium|stacks-queues|array,stack|LinkedIn,Visa|Asked by 2 to 4 companies
binary-tree-cameras|Binary Tree Cameras|Hard|dynamic-programming|dynamic-programming,tree,depth-first-search,binary-tree|DE Shaw|Asked by 1 company
contain-virus|Contain Virus|Hard|graphs|array,depth-first-search,breadth-first-search,matrix|Flipkart|Asked by 1 company
maximize-area-of-square-hole-in-grid|Maximize Area of Square Hole in Grid|Medium|sorting|array,sorting|Swiggy|Asked by 1 company
maximum-spending-after-buying-items|Maximum Spending After Buying Items|Hard|heaps|array,greedy,sorting,heap-priority-queue|Zomato|Asked by 1 company
minimum-remove-to-make-valid-parentheses|Minimum Remove to Make Valid Parentheses|Medium|stacks-queues|string,stack|Meta|Asked by 1 company
rank-teams-by-votes|Rank Teams by Votes|Medium|sorting|array,hash-table,string,sorting|Atlassian|Asked by 1 company
best-team-with-no-conflicts|Best Team With No Conflicts|Medium|dynamic-programming|array,dynamic-programming,sorting,longest-increasing-subsequence|Morgan Stanley|Asked by 1 company
count-the-number-of-arrays-with-k-matching-adjacent-elements|Count the Number of Arrays with K Matching Adjacent Elements|Hard|arrays-hashing|math,combinatorics,fermat-s-little-theorem|PhonePe|Asked by 1 company
difference-between-maximum-and-minimum-price-sum|Difference Between Maximum and Minimum Price Sum|Hard|dynamic-programming|array,dynamic-programming,tree,depth-first-search|Media.net|Asked by 1 company
find-minimum-cost-to-remove-array-elements|Find Minimum Cost to Remove Array Elements|Medium|dynamic-programming|array,dynamic-programming|DE Shaw|Asked by 1 company
length-of-longest-v-shaped-diagonal-segment|Length of Longest V-Shaped Diagonal Segment|Hard|dynamic-programming|array,dynamic-programming,memoization,matrix|Visa|Asked by 1 company
nested-list-weight-sum-ii|Nested List Weight Sum II|Medium|graphs|stack,depth-first-search,breadth-first-search|LinkedIn|Asked by 1 company
parallel-courses-iii|Parallel Courses III|Hard|dynamic-programming|array,dynamic-programming,graph-theory,topological-sort|Snowflake|Asked by 1 company
plus-one|Plus One|Easy|arrays-hashing|array,math|Intuit|Asked by 1 company
split-the-array-to-make-coprime-products|Split the Array to Make Coprime Products|Hard|arrays-hashing|array,hash-table,math,number-theory|Zomato|Asked by 1 company
stock-price-fluctuation|Stock Price Fluctuation|Medium|heaps|hash-table,design,heap-priority-queue,data-stream|Atlassian|Asked by 1 company
string-compression-iii|String Compression III|Medium|arrays-hashing|string|Qualcomm|Asked by 1 company
valid-word-abbreviation|Valid Word Abbreviation|Easy|two-pointers|two-pointers,string|Meta|Asked by 1 company
bitwise-or-of-all-subsequence-sums|Bitwise OR of All Subsequence Sums|Medium|arrays-hashing|array,math,bit-manipulation,brainteaser|Zomato|Asked by 1 company
count-good-meals|Count Good Meals|Medium|arrays-hashing|array,hash-table|Swiggy|Asked by 1 company
count-the-number-of-square-free-subsets|Count the Number of Square-Free Subsets|Medium|dynamic-programming|array,math,dynamic-programming,bit-manipulation|Media.net|Asked by 1 company
dungeon-game|Dungeon Game|Hard|dynamic-programming|array,dynamic-programming,matrix|Intuit|Asked by 1 company
flatten-2d-vector|Flatten 2D Vector|Medium|two-pointers|array,two-pointers,design,iterator|Airbnb|Asked by 1 company
maximum-amount-of-money-robot-can-earn|Maximum Amount of Money Robot Can Earn|Medium|dynamic-programming|array,dynamic-programming,matrix|PhonePe|Asked by 1 company
maximum-number-of-ones|Maximum Number of Ones|Hard|heaps|math,greedy,sorting,heap-priority-queue|Qualcomm|Asked by 1 company
maximum-number-of-subsequences-after-one-inserting|Maximum Number of Subsequences After One Inserting|Medium|dynamic-programming|string,dynamic-programming,greedy,prefix-sum|DE Shaw|Asked by 1 company
substring-with-concatenation-of-all-words|Substring with Concatenation of All Words|Hard|sliding-window|hash-table,string,sliding-window|Samsung|Asked by 1 company
valid-palindrome-ii|Valid Palindrome II|Easy|two-pointers|two-pointers,string,greedy|Meta|Asked by 1 company
design-snake-game|Design Snake Game|Medium|stacks-queues|array,hash-table,design,queue|Atlassian|Asked by 1 company
find-words-that-can-be-formed-by-characters|Find Words That Can Be Formed by Characters|Easy|arrays-hashing|array,hash-table,string,counting|PayPal|Asked by 1 company
frequencies-of-shortest-supersequences|Frequencies of Shortest Supersequences|Hard|graphs|array,string,bit-manipulation,graph-theory|PhonePe|Asked by 1 company
guess-number-higher-or-lower|Guess Number Higher or Lower|Easy|binary-search|binary-search,interactive|Samsung|Asked by 1 company
high-five|High Five|Easy|heaps|array,hash-table,sorting,heap-priority-queue|Goldman Sachs|Asked by 1 company
maximum-candies-you-can-get-from-boxes|Maximum Candies You Can Get from Boxes|Hard|graphs|array,breadth-first-search,graph-theory|Airbnb|Asked by 1 company
minimum-cost-to-move-chips-to-the-same-position|Minimum Cost to Move Chips to The Same Position|Easy|greedy|array,math,greedy|Morgan Stanley|Asked by 1 company
minimum-total-space-wasted-with-k-resizing-operations|Minimum Total Space Wasted With K Resizing Operations|Medium|dynamic-programming|array,dynamic-programming,prefix-sum|Media.net|Asked by 1 company
minimum-value-to-get-positive-step-by-step-sum|Minimum Value to Get Positive Step by Step Sum|Easy|arrays-hashing|array,prefix-sum|Swiggy|Asked by 1 company
number-of-islands-ii|Number of Islands II|Hard|arrays-hashing|array,hash-table,union-find|Uber|Asked by 1 company
shortest-cycle-in-a-graph|Shortest Cycle in a Graph|Hard|graphs|breadth-first-search,graph-theory|Zomato|Asked by 1 company
transform-array-to-all-equal-elements|Transform Array to All Equal Elements|Medium|greedy|array,greedy|Flipkart|Asked by 1 company
binary-tree-vertical-order-traversal|Binary Tree Vertical Order Traversal|Medium|trees|hash-table,tree,depth-first-search,breadth-first-search|Meta|Asked by 1 company
closest-equal-element-queries|Closest Equal Element Queries|Medium|binary-search|array,hash-table,binary-search|Salesforce|Asked by 1 company
construct-quad-tree|Construct Quad Tree|Medium|trees|array,divide-and-conquer,tree,matrix|Uber|Asked by 1 company
count-islands-with-total-value-divisible-by-k|Count Islands With Total Value Divisible by K|Medium|graphs|array,depth-first-search,breadth-first-search,union-find|Intuit|Asked by 1 company
find-the-longest-valid-obstacle-course-at-each-position|Find the Longest Valid Obstacle Course at Each Position|Hard|binary-search|array,binary-search,binary-indexed-tree,longest-increasing-subsequence|Morgan Stanley|Asked by 1 company
fraction-to-recurring-decimal|Fraction to Recurring Decimal|Medium|arrays-hashing|hash-table,math,string|Goldman Sachs|Asked by 1 company
maximum-genetic-difference-query|Maximum Genetic Difference Query|Hard|arrays-hashing|array,hash-table,bit-manipulation,depth-first-search|Media.net|Asked by 1 company
maximum-tastiness-of-candy-basket|Maximum Tastiness of Candy Basket|Medium|binary-search|array,binary-search,greedy,sorting|PhonePe|Asked by 1 company
minimum-size-subarray-in-infinite-array|Minimum Size Subarray in Infinite Array|Medium|sliding-window|array,hash-table,sliding-window,prefix-sum|DE Shaw|Asked by 1 company
number-of-ways-to-divide-a-long-corridor|Number of Ways to Divide a Long Corridor|Hard|dynamic-programming|math,string,dynamic-programming|Zomato|Asked by 1 company
shortest-word-distance-ii|Shortest Word Distance II|Medium|two-pointers|array,hash-table,two-pointers,string|LinkedIn|Asked by 1 company
smallest-common-region|Smallest Common Region|Medium|trees|array,hash-table,string,tree|Airbnb|Asked by 1 company
check-if-point-is-reachable|Check if Point Is Reachable|Hard|arrays-hashing|math,number-theory,euclidean-algorithm,greatest-common-divisor|PhonePe|Asked by 1 company
count-the-hidden-sequences|Count the Hidden Sequences|Medium|arrays-hashing|array,prefix-sum|Zomato|Asked by 1 company
design-excel-sum-formula|Design Excel Sum Formula|Hard|graphs|array,hash-table,string,graph-theory|Airbnb|Asked by 1 company
implement-router|Implement Router|Medium|binary-search|array,hash-table,binary-search,design|Cisco|Asked by 1 company
maximum-difference-score-in-a-grid|Maximum Difference Score in a Grid|Medium|dynamic-programming|array,dynamic-programming,matrix|Intuit|Asked by 1 company
maximum-points-after-collecting-coins-from-all-nodes|Maximum Points After Collecting Coins From All Nodes|Hard|dynamic-programming|array,dynamic-programming,bit-manipulation,tree|DE Shaw|Asked by 1 company
minimum-cost-to-buy-apples|Minimum Cost to Buy Apples|Medium|heaps|array,graph-theory,heap-priority-queue,shortest-path|Media.net|Asked by 1 company
minimum-number-of-coins-to-be-added|Minimum Number of Coins to be Added|Medium|greedy|array,greedy,sorting|Flipkart|Asked by 1 company
minimum-number-of-lines-to-cover-points|Minimum Number of Lines to Cover Points|Medium|dynamic-programming|array,hash-table,math,dynamic-programming|Morgan Stanley|Asked by 1 company
minimum-operations-to-write-the-letter-y-on-a-grid|Minimum Operations to Write the Letter Y on a Grid|Medium|arrays-hashing|array,hash-table,matrix,counting|Visa|Asked by 1 company
minimum-path-sum|Minimum Path Sum|Medium|dynamic-programming|array,dynamic-programming,matrix|Goldman Sachs|Asked by 1 company
smallest-substring-with-identical-characters-i|Smallest Substring With Identical Characters I|Hard|binary-search|array,binary-search,enumeration|Salesforce|Asked by 1 company
vertical-order-traversal-of-a-binary-tree|Vertical Order Traversal of a Binary Tree|Hard|trees|hash-table,tree,depth-first-search,breadth-first-search|Samsung|Asked by 1 company
calculate-amount-paid-in-taxes|Calculate Amount Paid in Taxes|Easy|arrays-hashing|array,simulation|Snowflake|Asked by 1 company
design-movie-rental-system|Design Movie Rental System|Hard|heaps|array,hash-table,design,heap-priority-queue|Flipkart|Asked by 1 company
find-subarrays-with-equal-sum|Find Subarrays With Equal Sum|Easy|arrays-hashing|array,hash-table|Morgan Stanley|Asked by 1 company
high-access-employees|High-Access Employees|Medium|sorting|array,hash-table,string,sorting|Atlassian|Asked by 1 company
maximum-xor-of-two-non-overlapping-subtrees|Maximum XOR of Two Non-Overlapping Subtrees|Hard|trees|tree,depth-first-search,graph-theory,trie|Media.net|Asked by 1 company
minimum-changes-to-make-alternating-binary-string|Minimum Changes To Make Alternating Binary String|Easy|arrays-hashing|string|Tesla|Asked by 1 company
most-profitable-path-in-a-tree|Most Profitable Path in a Tree|Medium|trees|array,tree,depth-first-search,breadth-first-search|Intuit|Asked by 1 company
pythagorean-distance-nodes-in-a-tree|Pythagorean Distance Nodes in a Tree|Medium|trees|tree,breadth-first-search|PayPal|Asked by 1 company
removing-minimum-number-of-magic-beans|Removing Minimum Number of Magic Beans|Medium|greedy|array,greedy,sorting,enumeration|DE Shaw|Asked by 1 company
smallest-substring-with-identical-characters-ii|Smallest Substring With Identical Characters II|Hard|binary-search|string,binary-search|Salesforce|Asked by 1 company
squares-of-a-sorted-array|Squares of a Sorted Array|Easy|two-pointers|array,two-pointers,sorting|Uber|Asked by 1 company
find-the-celebrity|Find the Celebrity|Medium|two-pointers|two-pointers,graph-theory,interactive|LinkedIn|Asked by 1 company
first-unique-number|First Unique Number|Medium|stacks-queues|array,hash-table,design,queue|Uber|Asked by 1 company
lemonade-change|Lemonade Change|Easy|greedy|array,greedy|Infosys|Asked by 1 company
maximum-number-of-integers-to-choose-from-a-range-i|Maximum Number of Integers to Choose From a Range I|Medium|binary-search|array,hash-table,binary-search,greedy|PayPal|Asked by 1 company
maximum-subsequence-score|Maximum Subsequence Score|Medium|heaps|array,greedy,sorting,heap-priority-queue|DE Shaw|Asked by 1 company
number-of-paths-with-max-score|Number of Paths with Max Score|Hard|dynamic-programming|array,dynamic-programming,matrix|Samsung|Asked by 1 company
pour-water|Pour Water|Medium|arrays-hashing|array,simulation|Airbnb|Asked by 1 company
sum-of-remoteness-of-all-cells|Sum of Remoteness of All Cells|Medium|graphs|array,hash-table,depth-first-search,breadth-first-search|Media.net|Asked by 1 company
the-employee-that-worked-on-the-longest-task|The Employee That Worked on the Longest Task|Easy|arrays-hashing|array|Morgan Stanley|Asked by 1 company
the-skyline-problem|The Skyline Problem|Hard|heaps|array,divide-and-conquer,binary-indexed-tree,segment-tree|Zomato|Asked by 1 company
find-the-length-of-the-longest-common-prefix|Find the Length of the Longest Common Prefix|Medium|arrays-hashing|array,hash-table,string,trie|Visa|Asked by 1 company
find-the-number-of-subsequences-with-equal-gcd|Find the Number of Subsequences With Equal GCD|Hard|dynamic-programming|array,math,dynamic-programming,number-theory|Infosys|Asked by 1 company
kth-smallest-element-in-a-bst|Kth Smallest Element in a BST|Medium|trees|tree,depth-first-search,binary-search-tree,binary-tree|Uber|Asked by 1 company
lucky-numbers-in-a-matrix|Lucky Numbers in a Matrix|Easy|arrays-hashing|array,matrix|Cisco|Asked by 1 company
maximum-points-tourist-can-earn|Maximum Points Tourist Can Earn|Medium|dynamic-programming|array,dynamic-programming,matrix|DE Shaw|Asked by 1 company
maximum-value-of-an-ordered-triplet-ii|Maximum Value of an Ordered Triplet II|Medium|arrays-hashing|array,prefix-sum|Media.net|Asked by 1 company
meeting-scheduler|Meeting Scheduler|Medium|two-pointers|array,two-pointers,sorting|PayPal|Asked by 1 company
minimum-cost-of-a-path-with-special-roads|Minimum Cost of a Path With Special Roads|Medium|heaps|array,graph-theory,heap-priority-queue,shortest-path|Samsung|Asked by 1 company
number-of-distinct-substrings-in-a-string|Number of Distinct Substrings in a String|Medium|arrays-hashing|string,trie,rolling-hash,suffix-array|Intuit|Asked by 1 company
reverse-string|Reverse String|Easy|two-pointers|two-pointers,string|Qualcomm|Asked by 1 company
the-score-of-students-solving-math-expression|The Score of Students Solving Math Expression|Hard|dynamic-programming|array,hash-table,math,string|Flipkart|Asked by 1 company
throne-inheritance|Throne Inheritance|Medium|trees|hash-table,tree,depth-first-search,design|Snowflake|Asked by 1 company
compare-version-numbers|Compare Version Numbers|Medium|two-pointers|two-pointers,string|Zoho|Asked by 1 company
diameter-of-binary-tree|Diameter of Binary Tree|Easy|trees|tree,depth-first-search,binary-tree,dp-on-trees|Meta|Asked by 1 company
find-the-closest-palindrome|Find the Closest Palindrome|Hard|arrays-hashing|math,string|Uber|Asked by 1 company
length-of-the-longest-subsequence-that-sums-to-target|Length of the Longest Subsequence That Sums to Target|Medium|dynamic-programming|array,dynamic-programming,knapsack-problem,0-1-knapsack|Intuit|Asked by 1 company
maximum-palindromes-after-operations|Maximum Palindromes After Operations|Medium|greedy|array,hash-table,string,greedy|Salesforce|Asked by 1 company
maximum-value-of-an-ordered-triplet-i|Maximum Value of an Ordered Triplet I|Easy|arrays-hashing|array,prefix-sum|Media.net|Asked by 1 company
minimize-deviation-in-array|Minimize Deviation in Array|Hard|heaps|array,greedy,heap-priority-queue,ordered-set|Samsung|Asked by 1 company
minimum-cost-to-reach-city-with-discounts|Minimum Cost to Reach City With Discounts|Medium|heaps|graph-theory,heap-priority-queue,shortest-path,dijkstra-s-algorithm|Flipkart|Asked by 1 company
minimum-runes-to-add-to-cast-spell|Minimum Runes to Add to Cast Spell|Hard|graphs|array,depth-first-search,breadth-first-search,graph-theory|DE Shaw|Asked by 1 company
sliding-puzzle|Sliding Puzzle|Hard|dynamic-programming|array,dynamic-programming,backtracking,breadth-first-search|Airbnb|Asked by 1 company
smallest-range-ii|Smallest Range II|Medium|greedy|array,math,greedy,sorting|Adobe|Asked by 1 company
split-the-array|Split the Array|Easy|arrays-hashing|array,hash-table,counting|Visa|Asked by 1 company
step-by-step-directions-from-a-binary-tree-node-to-another|Step-By-Step Directions From a Binary Tree Node to Another|Medium|trees|string,tree,depth-first-search,binary-tree|Snowflake|Asked by 1 company
maximize-greatness-of-an-array|Maximize Greatness of an Array|Medium|two-pointers|array,two-pointers,greedy,sorting|Nvidia|Asked by 1 company
maximum-total-beauty-of-the-gardens|Maximum Total Beauty of the Gardens|Hard|binary-search|array,two-pointers,binary-search,greedy|Intuit|Asked by 1 company
minimum-non-zero-product-of-the-array-elements|Minimum Non-Zero Product of the Array Elements|Medium|greedy|math,greedy,recursion|PayPal|Asked by 1 company
minimum-number-of-operations-to-make-string-sorted|Minimum Number of Operations to Make String Sorted|Hard|arrays-hashing|hash-table,math,string,combinatorics|Samsung|Asked by 1 company
number-of-possible-sets-of-closing-branches|Number of Possible Sets of Closing Branches|Hard|heaps|bit-manipulation,graph-theory,heap-priority-queue,enumeration|Atlassian|Asked by 1 company
numbers-with-same-consecutive-differences|Numbers With Same Consecutive Differences|Medium|graphs|backtracking,breadth-first-search|Flipkart|Asked by 1 company
painting-the-walls|Painting the Walls|Hard|dynamic-programming|array,dynamic-programming|Snowflake|Asked by 1 company
remove-k-digits|Remove K Digits|Medium|stacks-queues|string,stack,greedy,monotonic-stack|PhonePe|Asked by 1 company
find-all-anagrams-in-a-string|Find All Anagrams in a String|Medium|sliding-window|hash-table,string,sliding-window|Snowflake|Asked by 1 company
find-leaves-of-binary-tree|Find Leaves of Binary Tree|Medium|trees|tree,depth-first-search,binary-tree,dp-on-trees|LinkedIn|Asked by 1 company
find-maximum-value-in-a-constrained-sequence|Find Maximum Value in a Constrained Sequence|Medium|greedy|array,greedy|Samsung|Asked by 1 company
make-string-anti-palindrome|Make String Anti-palindrome|Hard|greedy|string,greedy,sorting,counting-sort|Intuit|Asked by 1 company
minimize-malware-spread|Minimize Malware Spread|Hard|graphs|array,hash-table,depth-first-search,breadth-first-search|Zomato|Asked by 1 company
queens-that-can-attack-the-king|Queens That Can Attack the King|Medium|arrays-hashing|array,matrix,simulation|Media.net|Asked by 1 company
relative-sort-array|Relative Sort Array|Easy|sorting|array,hash-table,sorting,counting-sort|DE Shaw|Asked by 1 company
remove-adjacent-almost-equal-characters|Remove Adjacent Almost-Equal Characters|Medium|dynamic-programming|string,dynamic-programming,greedy|Salesforce|Asked by 1 company
sum-of-k-mirror-numbers|Sum of k-Mirror Numbers|Hard|arrays-hashing|math,enumeration|Cisco|Asked by 1 company
triples-with-bitwise-and-equal-to-zero|Triples with Bitwise AND Equal To Zero|Hard|arrays-hashing|array,hash-table,bit-manipulation|Flipkart|Asked by 1 company
wildcard-matching|Wildcard Matching|Hard|dynamic-programming|string,dynamic-programming,greedy,recursion|Zoho|Asked by 1 company
destroy-sequential-targets|Destroy Sequential Targets|Medium|arrays-hashing|array,hash-table,counting|Intuit|Asked by 1 company
fair-candy-swap|Fair Candy Swap|Easy|binary-search|array,hash-table,binary-search,sorting|Swiggy|Asked by 1 company
implement-queue-using-stacks|Implement Queue using Stacks|Easy|stacks-queues|stack,design,queue|Qualcomm|Asked by 1 company
lowest-common-ancestor-of-a-binary-tree-iv|Lowest Common Ancestor of a Binary Tree IV|Medium|trees|hash-table,tree,depth-first-search,binary-tree|Atlassian|Asked by 1 company
maximum-number-of-occurrences-of-a-substring|Maximum Number of Occurrences of a Substring|Medium|sliding-window|hash-table,string,sliding-window|Salesforce|Asked by 1 company
middle-of-the-linked-list|Middle of the Linked List|Easy|linked-list|linked-list,two-pointers|Walmart Labs|Asked by 1 company
minimum-cost-to-make-array-equal|Minimum Cost to Make Array Equal|Hard|binary-search|array,binary-search,greedy,sorting|Cisco|Asked by 1 company
minimum-time-visiting-all-points|Minimum Time Visiting All Points|Easy|arrays-hashing|array,math,geometry|Media.net|Asked by 1 company
network-delay-time|Network Delay Time|Medium|graphs|depth-first-search,breadth-first-search,graph-theory,heap-priority-queue|Netflix|Asked by 1 company
palindrome-pairs|Palindrome Pairs|Hard|arrays-hashing|array,hash-table,string,trie|Airbnb|Asked by 1 company
smallest-greater-multiple-made-of-two-digits|Smallest Greater Multiple Made of Two Digits|Medium|arrays-hashing|math,enumeration|PayPal|Asked by 1 company
stone-game-ix|Stone Game IX|Medium|greedy|array,math,greedy,minimax|Samsung|Asked by 1 company
count-vowel-substrings-of-a-string|Count Vowel Substrings of a String|Easy|arrays-hashing|hash-table,string|Snowflake|Asked by 1 company
find-the-least-frequent-digit|Find The Least Frequent Digit|Easy|arrays-hashing|array,hash-table,math,counting|Flipkart|Asked by 1 company
invalid-transactions|Invalid Transactions|Medium|sorting|array,hash-table,string,sorting|Bloomberg|Asked by 1 company
make-the-xor-of-all-segments-equal-to-zero|Make the XOR of All Segments Equal to Zero|Hard|dynamic-programming|array,hash-table,dynamic-programming,bit-manipulation|Media.net|Asked by 1 company
minimum-cost-walk-in-weighted-graph|Minimum Cost Walk in Weighted Graph|Hard|arrays-hashing|array,bit-manipulation,union-find,graph-theory|DE Shaw|Asked by 1 company
number-of-black-blocks|Number of Black Blocks|Medium|arrays-hashing|array,hash-table,enumeration|Visa|Asked by 1 company
number-of-increasing-paths-in-a-grid|Number of Increasing Paths in a Grid|Hard|dynamic-programming|array,dynamic-programming,depth-first-search,breadth-first-search|Adobe|Asked by 1 company
number-of-substrings-with-fixed-ratio|Number of Substrings With Fixed Ratio|Medium|arrays-hashing|hash-table,math,string,prefix-sum|Intuit|Asked by 1 company
number-of-valid-move-combinations-on-chessboard|Number of Valid Move Combinations On Chessboard|Hard|recursion-backtracking|array,string,backtracking,simulation|PayPal|Asked by 1 company
number-of-valid-words-in-a-sentence|Number of Valid Words in a Sentence|Easy|arrays-hashing|string|Cisco|Asked by 1 company
partition-array-into-two-arrays-to-minimize-sum-difference|Partition Array Into Two Arrays to Minimize Sum Difference|Hard|dynamic-programming|array,two-pointers,binary-search,dynamic-programming|Samsung|Asked by 1 company
rectangle-overlap|Rectangle Overlap|Easy|arrays-hashing|math,geometry|Qualcomm|Asked by 1 company
sort-even-and-odd-indices-independently|Sort Even and Odd Indices Independently|Easy|sorting|array,sorting|Zoho|Asked by 1 company
sum-of-distances-in-tree|Sum of Distances in Tree|Hard|dynamic-programming|dynamic-programming,tree,depth-first-search,graph-theory|PhonePe|Asked by 1 company
find-the-winner-of-the-circular-game|Find the Winner of the Circular Game|Medium|stacks-queues|array,math,recursion,queue|Goldman Sachs|Asked by 1 company
largest-1-bordered-square|Largest 1-Bordered Square|Medium|dynamic-programming|array,dynamic-programming,matrix|Samsung|Asked by 1 company
largest-number|Largest Number|Medium|greedy|array,string,greedy,sorting|Zoho|Asked by 1 company
maximum-number-of-upgradable-servers|Maximum Number of Upgradable Servers|Medium|binary-search|array,math,binary-search|Snowflake|Asked by 1 company
minimum-cost-to-convert-string-i|Minimum Cost to Convert String I|Medium|arrays-hashing|array,string,graph-theory,shortest-path|Atlassian|Asked by 1 company
minimum-xor-sum-of-two-arrays|Minimum XOR Sum of Two Arrays|Hard|dynamic-programming|array,dynamic-programming,bit-manipulation,bitmask|Media.net|Asked by 1 company
number-of-equal-count-substrings|Number of Equal Count Substrings|Medium|sliding-window|hash-table,string,sliding-window,counting|Cisco|Asked by 1 company
number-of-subarrays-with-and-value-of-k|Number of Subarrays With AND Value of K|Hard|binary-search|array,binary-search,bit-manipulation,segment-tree|DE Shaw|Asked by 1 company
shortest-uncommon-substring-in-an-array|Shortest Uncommon Substring in an Array|Medium|arrays-hashing|array,hash-table,string,trie|Airbnb|Asked by 1 company
sum-of-decoded-numbers|Sum of Decoded Numbers|Medium|arrays-hashing|array,math,simulation|Flipkart|Asked by 1 company
basic-calculator-iv|Basic Calculator IV|Hard|stacks-queues|hash-table,math,string,stack|Intuit|Asked by 1 company
create-target-array-in-the-given-order|Create Target Array in the Given Order|Easy|arrays-hashing|array,simulation|Visa|Asked by 1 company
find-building-where-alice-and-bob-can-meet|Find Building Where Alice and Bob Can Meet|Hard|heaps|array,binary-search,stack,binary-indexed-tree|Infosys|Asked by 1 company
find-the-largest-area-of-square-inside-two-rectangles|Find the Largest Area of Square Inside Two Rectangles|Medium|arrays-hashing|array,math,geometry|Cisco|Asked by 1 company
flatten-a-multilevel-doubly-linked-list|Flatten a Multilevel Doubly Linked List|Medium|linked-list|linked-list,depth-first-search,doubly-linked-list|Bloomberg|Asked by 1 company
maximum-height-by-stacking-cuboids|Maximum Height by Stacking Cuboids|Hard|dynamic-programming|array,dynamic-programming,sorting|Samsung|Asked by 1 company
minimum-array-length-after-pair-removals|Minimum Array Length After Pair Removals|Medium|binary-search|array,hash-table,two-pointers,binary-search|Snowflake|Asked by 1 company
minimum-cost-to-convert-string-ii|Minimum Cost to Convert String II|Hard|dynamic-programming|array,string,dynamic-programming,graph-theory|Atlassian|Asked by 1 company
minimum-number-of-vertices-to-reach-all-nodes|Minimum Number of Vertices to Reach All Nodes|Medium|arrays-hashing|graph-theory,directed-acyclic-graph|Airbnb|Asked by 1 company
minimum-operations-to-form-subsequence-with-target-sum|Minimum Operations to Form Subsequence With Target Sum|Hard|greedy|array,greedy,bit-manipulation|Media.net|Asked by 1 company
my-calendar-i|My Calendar I|Medium|binary-search|array,binary-search,design,segment-tree|Uber|Asked by 1 company
number-of-substrings-containing-all-three-characters|Number of Substrings Containing All Three Characters|Medium|sliding-window|hash-table,string,sliding-window|DE Shaw|Asked by 1 company
rectangle-area|Rectangle Area|Medium|arrays-hashing|math,geometry|Tesla|Asked by 1 company
single-number-iii|Single Number III|Medium|arrays-hashing|array,bit-manipulation|Zomato|Asked by 1 company
check-if-binary-string-has-at-most-one-segment-of-ones|Check if Binary String Has at Most One Segment of Ones|Easy|arrays-hashing|string|Cisco|Asked by 1 company
count-paths-that-can-form-a-palindrome-in-a-tree|Count Paths That Can Form a Palindrome in a Tree|Hard|trees|hash-table,bit-manipulation,tree,depth-first-search|Uber|Asked by 1 company
delete-node-in-a-linked-list|Delete Node in a Linked List|Medium|linked-list|linked-list|Adobe|Asked by 1 company
find-the-maximum-length-of-a-good-subsequence-i|Find the Maximum Length of a Good Subsequence I|Medium|dynamic-programming|array,hash-table,dynamic-programming|Snowflake|Asked by 1 company
ip-to-cidr|IP to CIDR|Medium|arrays-hashing|string,bit-manipulation|Airbnb|Asked by 1 company
jump-game-ix|Jump Game IX|Medium|dynamic-programming|array,dynamic-programming|Media.net|Asked by 1 company
matchsticks-to-square|Matchsticks to Square|Medium|dynamic-programming|array,dynamic-programming,backtracking,bit-manipulation|PhonePe|Asked by 1 company
maximum-good-subarray-sum|Maximum Good Subarray Sum|Medium|arrays-hashing|array,hash-table,prefix-sum|Atlassian|Asked by 1 company
maximum-product-of-two-elements-in-an-array|Maximum Product of Two Elements in an Array|Easy|heaps|array,sorting,heap-priority-queue|Samsung|Asked by 1 company
maximum-strength-of-k-disjoint-subarrays|Maximum Strength of K Disjoint Subarrays|Hard|dynamic-programming|array,dynamic-programming,prefix-sum|DE Shaw|Asked by 1 company
minimize-maximum-component-cost|Minimize Maximum Component Cost|Medium|binary-search|binary-search,union-find,graph-theory,sorting|Salesforce|Asked by 1 company
number-of-adjacent-elements-with-the-same-color|Number of Adjacent Elements With the Same Color|Medium|arrays-hashing|array|Visa|Asked by 1 company
number-of-ways-to-separate-numbers|Number of Ways to Separate Numbers|Hard|dynamic-programming|string,dynamic-programming,prefix-sum|Walmart Labs|Asked by 1 company
sell-diminishing-valued-colored-balls|Sell Diminishing-Valued Colored Balls|Medium|heaps|array,math,binary-search,greedy|Goldman Sachs|Asked by 1 company
stone-game-viii|Stone Game VIII|Hard|dynamic-programming|array,math,dynamic-programming,minimax|Infosys|Asked by 1 company
unique-binary-search-trees|Unique Binary Search Trees|Medium|dynamic-programming|math,dynamic-programming,tree,binary-search-tree|Swiggy|Asked by 1 company
add-digits|Add Digits|Easy|arrays-hashing|math,simulation,number-theory|Adobe|Asked by 1 company
binary-tree-upside-down|Binary Tree Upside Down|Medium|trees|tree,depth-first-search,binary-tree|LinkedIn|Asked by 1 company
count-days-without-meetings|Count Days Without Meetings|Medium|sorting|array,sorting|Swiggy|Asked by 1 company
count-subarrays-with-distant-sums|Count Subarrays with Distant Sums|Hard|binary-search|array,binary-search,binary-indexed-tree,segment-tree|Media.net|Asked by 1 company
count-subarrays-with-fixed-bounds|Count Subarrays With Fixed Bounds|Hard|sliding-window|array,queue,sliding-window,monotonic-queue|Morgan Stanley|Asked by 1 company
count-the-number-of-vowel-strings-in-range|Count the Number of Vowel Strings in Range|Easy|arrays-hashing|array,string,counting|PayPal|Asked by 1 company
find-the-sum-of-the-power-of-all-subsequences|Find the Sum of the Power of All Subsequences|Hard|dynamic-programming|array,dynamic-programming,knapsack-problem,0-1-knapsack|DE Shaw|Asked by 1 company
maximum-number-of-visible-points|Maximum Number of Visible Points|Hard|sliding-window|array,math,geometry,sliding-window|Nvidia|Asked by 1 company
maximum-performance-of-a-team|Maximum Performance of a Team|Hard|heaps|array,greedy,sorting,heap-priority-queue|PhonePe|Asked by 1 company
minimum-sensors-to-cover-grid|Minimum Sensors to Cover Grid|Medium|arrays-hashing|math|Cisco|Asked by 1 company
number-of-nodes-in-the-sub-tree-with-the-same-label|Number of Nodes in the Sub-Tree With the Same Label|Medium|trees|hash-table,tree,depth-first-search,breadth-first-search|Samsung|Asked by 1 company
verbal-arithmetic-puzzle|Verbal Arithmetic Puzzle|Hard|recursion-backtracking|array,math,string,backtracking|Atlassian|Asked by 1 company
count-good-triplets-in-an-array|Count Good Triplets in an Array|Hard|binary-search|array,binary-search,divide-and-conquer,binary-indexed-tree|Walmart Labs|Asked by 1 company
find-minimum-in-rotated-sorted-array|Find Minimum in Rotated Sorted Array|Medium|binary-search|array,binary-search|Goldman Sachs|Asked by 1 company
find-the-maximum-length-of-a-good-subsequence-ii|Find the Maximum Length of a Good Subsequence II|Hard|dynamic-programming|array,hash-table,dynamic-programming|Snowflake|Asked by 1 company
lexicographically-largest-power-array|Lexicographically Largest Power Array|Hard|greedy|array,greedy,bit-manipulation|Media.net|Asked by 1 company
maximum-frequency-score-of-a-subarray|Maximum Frequency Score of a Subarray|Hard|sliding-window|array,hash-table,math,stack|PayPal|Asked by 1 company
minimum-deletions-to-make-string-k-special|Minimum Deletions to Make String K-Special|Medium|greedy|hash-table,string,greedy,sorting|DE Shaw|Asked by 1 company
nim-game|Nim Game|Easy|arrays-hashing|math,brainteaser,minimax,game-theory|Adobe|Asked by 1 company
smallest-missing-non-negative-integer-after-operations|Smallest Missing Non-negative Integer After Operations|Medium|greedy|array,hash-table,math,greedy|Atlassian|Asked by 1 company
split-a-string-in-balanced-strings|Split a String in Balanced Strings|Easy|greedy|string,greedy,counting|Salesforce|Asked by 1 company
bulb-switcher|Bulb Switcher|Medium|arrays-hashing|math,brainteaser|LinkedIn|Asked by 1 company
design-graph-with-shortest-path-calculator|Design Graph With Shortest Path Calculator|Hard|heaps|graph-theory,design,heap-priority-queue,shortest-path|Samsung|Asked by 1 company
greatest-sum-divisible-by-three|Greatest Sum Divisible by Three|Medium|dynamic-programming|array,dynamic-programming,greedy,sorting|DE Shaw|Asked by 1 company
kth-largest-element-in-a-stream|Kth Largest Element in a Stream|Easy|trees|tree,design,binary-search-tree,heap-priority-queue|Adobe|Asked by 1 company
maximum-number-of-integers-to-choose-from-a-range-ii|Maximum Number of Integers to Choose From a Range II|Medium|binary-search|array,binary-search,greedy,sorting|PayPal|Asked by 1 company
minimum-number-of-operations-to-make-arrays-similar|Minimum Number of Operations to Make Arrays Similar|Hard|greedy|array,greedy,sorting|Walmart Labs|Asked by 1 company
minimum-time-to-visit-a-cell-in-a-grid|Minimum Time to Visit a Cell In a Grid|Hard|graphs|array,breadth-first-search,graph-theory,heap-priority-queue|Atlassian|Asked by 1 company
minimum-time-to-visit-all-houses|Minimum Time to Visit All Houses|Medium|arrays-hashing|array,prefix-sum|Salesforce|Asked by 1 company
rearrange-string-k-distance-apart|Rearrange String k Distance Apart|Hard|heaps|hash-table,string,greedy,sorting|Zomato|Asked by 1 company
summary-ranges|Summary Ranges|Easy|arrays-hashing|array|Netflix|Asked by 1 company
transform-array-by-parity|Transform Array by Parity|Easy|sorting|array,sorting,counting|Infosys|Asked by 1 company
zuma-game|Zuma Game|Hard|dynamic-programming|string,dynamic-programming,stack,breadth-first-search|PhonePe|Asked by 1 company
diagonal-traverse|Diagonal Traverse|Medium|arrays-hashing|array,matrix,simulation|Cisco|Asked by 1 company
distribute-candies-among-children-ii|Distribute Candies Among Children II|Medium|arrays-hashing|math,combinatorics,enumeration|PhonePe|Asked by 1 company
find-winner-on-a-tic-tac-toe-game|Find Winner on a Tic Tac Toe Game|Easy|arrays-hashing|array,hash-table,matrix,simulation|Zoho|Asked by 1 company
knight-probability-in-chessboard|Knight Probability in Chessboard|Medium|dynamic-programming|dynamic-programming|Goldman Sachs|Asked by 1 company
maximum-good-subtree-score|Maximum Good Subtree Score|Hard|dynamic-programming|array,dynamic-programming,bit-manipulation,tree|Infosys|Asked by 1 company
minimum-operations-to-make-array-equal-ii|Minimum Operations to Make Array Equal II|Medium|greedy|array,math,greedy|Walmart Labs|Asked by 1 company
number-of-ways-to-paint-n-3-grid|Number of Ways to Paint N × 3 Grid|Hard|dynamic-programming|dynamic-programming,graph-coloring|Intuit|Asked by 1 company
paint-house-iii|Paint House III|Hard|dynamic-programming|array,dynamic-programming|PayPal|Asked by 1 company
preimage-size-of-factorial-zeroes-function|Preimage Size of Factorial Zeroes Function|Hard|binary-search|math,binary-search|Adobe|Asked by 1 company
query-kth-smallest-trimmed-number|Query Kth Smallest Trimmed Number|Medium|heaps|array,string,divide-and-conquer,sorting|DE Shaw|Asked by 1 company
the-time-when-the-network-becomes-idle|The Time When the Network Becomes Idle|Medium|graphs|array,breadth-first-search,graph-theory|Atlassian|Asked by 1 company
two-sum-iv-input-is-a-bst|Two Sum IV - Input is a BST|Easy|trees|hash-table,two-pointers,tree,depth-first-search|Samsung|Asked by 1 company
buildings-with-an-ocean-view|Buildings With an Ocean View|Medium|stacks-queues|array,stack,monotonic-stack|Meta|Asked by 1 company
create-maximum-number|Create Maximum Number|Hard|stacks-queues|array,two-pointers,stack,greedy|Flipkart|Asked by 1 company
divisor-game|Divisor Game|Easy|dynamic-programming|math,dynamic-programming,brainteaser,game-theory|Visa|Asked by 1 company
equal-row-and-column-pairs|Equal Row and Column Pairs|Medium|arrays-hashing|array,hash-table,matrix,simulation|DE Shaw|Asked by 1 company
faulty-keyboard|Faulty Keyboard|Easy|arrays-hashing|string,simulation|Samsung|Asked by 1 company
good-subsequence-queries|Good Subsequence Queries|Hard|arrays-hashing|array,math,segment-tree,number-theory|Infosys|Asked by 1 company
maximum-number-of-tasks-you-can-assign|Maximum Number of Tasks You Can Assign|Hard|binary-search|array,two-pointers,binary-search,greedy|Walmart Labs|Asked by 1 company
maximum-sum-obtained-of-any-permutation|Maximum Sum Obtained of Any Permutation|Medium|greedy|array,greedy,sorting,prefix-sum|PayPal|Asked by 1 company
minimum-absolute-difference-between-two-values|Minimum Absolute Difference Between Two Values|Easy|arrays-hashing|array,enumeration|Snowflake|Asked by 1 company
number-of-subarrays-with-bounded-maximum|Number of Subarrays with Bounded Maximum|Medium|two-pointers|array,two-pointers|Adobe|Asked by 1 company
reverse-pairs|Reverse Pairs|Hard|binary-search|array,binary-search,divide-and-conquer,binary-indexed-tree|Intuit|Asked by 1 company
sqrtx|Sqrt(x)|Easy|binary-search|math,binary-search,newton-s-method|Zoho|Asked by 1 company
stamping-the-sequence|Stamping The Sequence|Hard|stacks-queues|string,stack,greedy,queue|Morgan Stanley|Asked by 1 company
utf-8-validation|UTF-8 Validation|Medium|arrays-hashing|array,bit-manipulation|Tesla|Asked by 1 company
4sum|4Sum|Medium|two-pointers|array,two-pointers,sorting|Nvidia|Asked by 1 company
all-paths-from-source-to-target|All Paths From Source to Target|Medium|graphs|backtracking,depth-first-search,breadth-first-search,graph-theory|Netflix|Asked by 1 company
count-elements-with-maximum-frequency|Count Elements With Maximum Frequency|Easy|arrays-hashing|array,hash-table,counting|Walmart Labs|Asked by 1 company
count-monobit-integers|Count Monobit Integers|Easy|arrays-hashing|bit-manipulation,enumeration|Zoho|Asked by 1 company
count-nodes-with-the-highest-score|Count Nodes With the Highest Score|Medium|trees|array,tree,depth-first-search,binary-tree|Visa|Asked by 1 company
decode-ways|Decode Ways|Medium|dynamic-programming|string,dynamic-programming|Goldman Sachs|Asked by 1 company
find-valid-pair-of-adjacent-digits-in-string|Find Valid Pair of Adjacent Digits in String|Easy|arrays-hashing|hash-table,string,counting|Oracle|Asked by 1 company
maximum-deletions-on-a-string|Maximum Deletions on a String|Hard|dynamic-programming|string,dynamic-programming,rolling-hash,string-matching|DE Shaw|Asked by 1 company
maximum-score-from-removing-substrings|Maximum Score From Removing Substrings|Medium|stacks-queues|string,stack,greedy|Swiggy|Asked by 1 company
minimum-time-to-collect-all-apples-in-a-tree|Minimum Time to Collect All Apples in a Tree|Medium|trees|hash-table,tree,depth-first-search,breadth-first-search|Cisco|Asked by 1 company
smallest-range-i|Smallest Range I|Easy|arrays-hashing|array,math|Adobe|Asked by 1 company
sort-transformed-array|Sort Transformed Array|Medium|two-pointers|array,math,two-pointers,sorting|LinkedIn|Asked by 1 company
strange-printer|Strange Printer|Hard|dynamic-programming|string,dynamic-programming|Intuit|Asked by 1 company
basic-calculator-iii|Basic Calculator III|Hard|stacks-queues|math,string,stack,recursion|Intuit|Asked by 1 company
find-all-possible-recipes-from-given-supplies|Find All Possible Recipes from Given Supplies|Medium|graphs|array,hash-table,string,graph-theory|Tesla|Asked by 1 company
maximum-length-of-repeated-subarray|Maximum Length of Repeated Subarray|Medium|dynamic-programming|array,binary-search,dynamic-programming,sliding-window|Netflix|Asked by 1 company
maximum-length-substring-with-two-occurrences|Maximum Length Substring With Two Occurrences|Easy|sliding-window|hash-table,string,sliding-window|Walmart Labs|Asked by 1 company
median-of-a-row-wise-sorted-matrix|Median of a Row Wise Sorted Matrix|Medium|binary-search|array,binary-search,matrix|DE Shaw|Asked by 1 company
minimize-rounding-error-to-meet-target|Minimize Rounding Error to Meet Target|Medium|greedy|array,math,string,greedy|Airbnb|Asked by 1 company
minimum-cost-to-hire-k-workers|Minimum Cost to Hire K Workers|Hard|heaps|array,greedy,sorting,heap-priority-queue|Apple|Asked by 1 company
partition-to-k-equal-sum-subsets|Partition to K Equal Sum Subsets|Medium|dynamic-programming|array,dynamic-programming,backtracking,bit-manipulation|LinkedIn|Asked by 1 company
remove-all-occurrences-of-a-substring|Remove All Occurrences of a Substring|Medium|stacks-queues|string,stack,simulation|Zoho|Asked by 1 company
reverse-substrings-between-each-pair-of-parentheses|Reverse Substrings Between Each Pair of Parentheses|Medium|stacks-queues|string,stack,bracket-sequences|Adobe|Asked by 1 company
search-a-2d-matrix-ii|Search a 2D Matrix II|Medium|binary-search|array,binary-search,divide-and-conquer,matrix|Zomato|Asked by 1 company
shortest-path-in-binary-matrix|Shortest Path in Binary Matrix|Medium|graphs|array,breadth-first-search,matrix|Meta|Asked by 1 company
two-furthest-houses-with-different-colors|Two Furthest Houses With Different Colors|Easy|greedy|array,greedy|Visa|Asked by 1 company
valid-arrangement-of-pairs|Valid Arrangement of Pairs|Hard|arrays-hashing|array,depth-first-search,graph-theory,eulerian-circuit|Goldman Sachs|Asked by 1 company
circular-permutation-in-binary-representation|Circular Permutation in Binary Representation|Medium|recursion-backtracking|math,backtracking,bit-manipulation|Walmart Labs|Asked by 1 company
convert-to-base-2|Convert to Base -2|Medium|arrays-hashing|math|Airbnb|Asked by 1 company
count-ways-to-build-rooms-in-an-ant-colony|Count Ways to Build Rooms in an Ant Colony|Hard|dynamic-programming|array,math,dynamic-programming,tree|Adobe|Asked by 1 company
cut-off-trees-for-golf-event|Cut Off Trees for Golf Event|Hard|graphs|array,breadth-first-search,heap-priority-queue,matrix|Flipkart|Asked by 1 company
determine-the-winner-of-a-bowling-game|Determine the Winner of a Bowling Game|Easy|arrays-hashing|array,simulation|DE Shaw|Asked by 1 company
earliest-possible-day-of-full-bloom|Earliest Possible Day of Full Bloom|Hard|greedy|array,greedy,sorting|Visa|Asked by 1 company
find-maximum-non-decreasing-array-length|Find Maximum Non-decreasing Array Length|Hard|dynamic-programming|array,binary-search,dynamic-programming,stack|Media.net|Asked by 1 company
leftmost-column-with-at-least-a-one|Leftmost Column with at Least a One|Medium|binary-search|array,binary-search,matrix,interactive|Uber|Asked by 1 company
maximum-frequency-stack|Maximum Frequency Stack|Hard|stacks-queues|hash-table,stack,design,ordered-set|Salesforce|Asked by 1 company
minimum-number-of-work-sessions-to-finish-the-tasks|Minimum Number of Work Sessions to Finish the Tasks|Medium|dynamic-programming|array,dynamic-programming,backtracking,bit-manipulation|Swiggy|Asked by 1 company
possible-bipartition|Possible Bipartition|Medium|graphs|depth-first-search,breadth-first-search,union-find,graph-theory|Samsung|Asked by 1 company
robot-return-to-origin|Robot Return to Origin|Easy|arrays-hashing|string,simulation|Goldman Sachs|Asked by 1 company
count-the-number-of-ideal-arrays|Count the Number of Ideal Arrays|Hard|dynamic-programming|math,dynamic-programming,combinatorics,number-theory|Infosys|Asked by 1 company
count-the-number-of-inversions|Count the Number of Inversions|Hard|dynamic-programming|array,dynamic-programming|Salesforce|Asked by 1 company
design-file-system|Design File System|Medium|arrays-hashing|hash-table,string,design,trie|Airbnb|Asked by 1 company
find-minimum-time-to-reach-last-room-i|Find Minimum Time to Reach Last Room I|Medium|heaps|array,graph-theory,heap-priority-queue,matrix|Uber|Asked by 1 company
find-the-minimum-amount-of-time-to-brew-potions|Find the Minimum Amount of Time to Brew Potions|Medium|arrays-hashing|array,simulation,prefix-sum|Goldman Sachs|Asked by 1 company
find-the-n-th-value-after-k-seconds|Find the N-th Value After K Seconds|Medium|arrays-hashing|array,math,simulation,combinatorics|Walmart Labs|Asked by 1 company
ipo|IPO|Hard|heaps|array,greedy,sorting,heap-priority-queue|Samsung|Asked by 1 company
match-alphanumerical-pattern-in-matrix-i|Match Alphanumerical Pattern in Matrix I|Medium|arrays-hashing|array,hash-table,string,matrix|Visa|Asked by 1 company
merge-close-characters|Merge Close Characters|Medium|arrays-hashing|hash-table,string,simulation|Zoho|Asked by 1 company
minimum-number-of-valid-strings-to-form-target-i|Minimum Number of Valid Strings to Form Target I|Medium|dynamic-programming|array,string,binary-search,dynamic-programming|Media.net|Asked by 1 company
paint-house|Paint House|Medium|dynamic-programming|array,dynamic-programming|LinkedIn|Asked by 1 company
plates-between-candles|Plates Between Candles|Medium|binary-search|array,string,binary-search,prefix-sum|Adobe|Asked by 1 company
sum-root-to-leaf-numbers|Sum Root to Leaf Numbers|Medium|trees|tree,depth-first-search,binary-tree|Meta|Asked by 1 company
take-gifts-from-the-richest-pile|Take Gifts From the Richest Pile|Easy|heaps|array,heap-priority-queue,simulation|DE Shaw|Asked by 1 company
two-city-scheduling|Two City Scheduling|Medium|greedy|array,greedy,sorting,hungarian-algorithm|Swiggy|Asked by 1 company
car-pooling|Car Pooling|Medium|heaps|array,sorting,heap-priority-queue,simulation|Goldman Sachs|Asked by 1 company
choose-numbers-from-two-arrays-in-range|Choose Numbers From Two Arrays in Range|Hard|dynamic-programming|array,dynamic-programming|Adobe|Asked by 1 company
convert-sorted-array-to-binary-search-tree|Convert Sorted Array to Binary Search Tree|Easy|trees|array,divide-and-conquer,tree,binary-search-tree|Airbnb|Asked by 1 company
find-the-maximum-divisibility-score|Find the Maximum Divisibility Score|Easy|arrays-hashing|array|DE Shaw|Asked by 1 company
is-graph-bipartite|Is Graph Bipartite?|Medium|graphs|depth-first-search,breadth-first-search,union-find,graph-theory|Samsung|Asked by 1 company
maximize-the-minimum-game-score|Maximize the Minimum Game Score|Hard|binary-search|array,binary-search,greedy|Infosys|Asked by 1 company
xor-operation-in-an-array|XOR Operation in an Array|Easy|arrays-hashing|math,bit-manipulation|Walmart Labs|Asked by 1 company
boundary-of-binary-tree|Boundary of Binary Tree|Medium|trees|tree,depth-first-search,binary-tree|Snowflake|Asked by 1 company
break-a-palindrome|Break a Palindrome|Medium|greedy|string,greedy|Nvidia|Asked by 1 company
contiguous-array|Contiguous Array|Medium|arrays-hashing|array,hash-table,prefix-sum|Morgan Stanley|Asked by 1 company
design-search-autocomplete-system|Design Search Autocomplete System|Hard|heaps|string,depth-first-search,design,trie|Netflix|Asked by 1 company
design-underground-system|Design Underground System|Medium|arrays-hashing|hash-table,string,design|Bloomberg|Asked by 1 company
eat-pizzas|Eat Pizzas!|Medium|greedy|array,greedy,sorting|Infosys|Asked by 1 company
lowest-common-ancestor-of-a-binary-search-tree|Lowest Common Ancestor of a Binary Search Tree|Medium|trees|tree,depth-first-search,binary-search-tree,binary-tree|LinkedIn|Asked by 1 company
max-number-of-k-sum-pairs|Max Number of K-Sum Pairs|Medium|two-pointers|array,hash-table,two-pointers,sorting|DE Shaw|Asked by 1 company
maximum-distance-between-unequal-words-in-array-i|Maximum Distance Between Unequal Words in Array I|Easy|arrays-hashing|array,string|Walmart Labs|Asked by 1 company
odd-string-difference|Odd String Difference|Easy|arrays-hashing|array,hash-table,string|Visa|Asked by 1 company
smallest-range-covering-elements-from-k-lists|Smallest Range Covering Elements from K Lists|Hard|heaps|array,hash-table,greedy,sliding-window|PhonePe|Asked by 1 company
angle-between-hands-of-a-clock|Angle Between Hands of a Clock|Medium|arrays-hashing|math|Zoho|Asked by 1 company
concatenation-of-array|Concatenation of Array|Easy|arrays-hashing|array,simulation|Google|Asked by 1 company
decrypt-string-from-alphabet-to-integer-mapping|Decrypt String from Alphabet to Integer Mapping|Easy|arrays-hashing|string|Salesforce|Asked by 1 company
final-prices-with-a-special-discount-in-a-shop|Final Prices With a Special Discount in a Shop|Easy|stacks-queues|array,stack,monotonic-stack|Uber|Asked by 1 company
find-the-duplicate-number|Find the Duplicate Number|Medium|binary-search|array,two-pointers,binary-search,bit-manipulation|Nvidia|Asked by 1 company
get-the-maximum-score|Get the Maximum Score|Hard|dynamic-programming|array,two-pointers,dynamic-programming,greedy|Zomato|Asked by 1 company
kth-smallest-element-in-a-sorted-matrix|Kth Smallest Element in a Sorted Matrix|Medium|heaps|array,binary-search,sorting,heap-priority-queue|PhonePe|Asked by 1 company
minimize-xor|Minimize XOR|Medium|greedy|greedy,bit-manipulation|Adobe|Asked by 1 company
minimum-difficulty-of-a-job-schedule|Minimum Difficulty of a Job Schedule|Hard|dynamic-programming|array,dynamic-programming|Atlassian|Asked by 1 company
painting-a-grid-with-three-different-colors|Painting a Grid With Three Different Colors|Hard|dynamic-programming|dynamic-programming,graph-coloring|Intuit|Asked by 1 company
range-sum-of-bst|Range Sum of BST|Easy|trees|tree,depth-first-search,binary-search-tree,binary-tree|Meta|Asked by 1 company
rectangle-area-ii|Rectangle Area II|Hard|arrays-hashing|array,segment-tree,sweep-line,ordered-set|Flipkart|Asked by 1 company
shortest-string-that-contains-three-strings|Shortest String That Contains Three Strings|Medium|greedy|string,greedy,enumeration|DE Shaw|Asked by 1 company
string-transformation|String Transformation|Hard|dynamic-programming|math,string,dynamic-programming,string-matching|Snowflake|Asked by 1 company
sum-of-two-integers|Sum of Two Integers|Medium|arrays-hashing|math,bit-manipulation|Swiggy|Asked by 1 company
time-needed-to-inform-all-employees|Time Needed to Inform All Employees|Medium|trees|tree,depth-first-search,breadth-first-search|Media.net|Asked by 1 company
check-whether-two-strings-are-almost-equivalent|Check Whether Two Strings are Almost Equivalent|Easy|arrays-hashing|hash-table,string,counting|Salesforce|Asked by 1 company
evaluate-reverse-polish-notation|Evaluate Reverse Polish Notation|Medium|stacks-queues|array,math,stack|Tesla|Asked by 1 company
make-sum-divisible-by-p|Make Sum Divisible by P|Medium|arrays-hashing|array,hash-table,prefix-sum|PhonePe|Asked by 1 company
merge-operations-to-turn-array-into-a-palindrome|Merge Operations to Turn Array Into a Palindrome|Medium|two-pointers|array,two-pointers,greedy|Adobe|Asked by 1 company
sum-game|Sum Game|Medium|greedy|math,string,greedy,game-theory|DE Shaw|Asked by 1 company
the-earliest-moment-when-everyone-become-friends|The Earliest Moment When Everyone Become Friends|Medium|sorting|array,union-find,sorting|Uber|Asked by 1 company
`;

export const COMPANY_GROUPS = ['Asked by 10+ companies', 'Asked by 5 to 9 companies', 'Asked by 2 to 4 companies', 'Asked by 1 company'];

export const COMPANY: PracticeItem[] = RAW.trim()
  .split('\n')
  .map((line) => {
    const [slug, title, diff, topic, tags, cos, group] = line.split('|');
    return {
      id: `lc-${slug}`,
      title,
      url: `https://leetcode.com/problems/${slug}/`,
      platform: 'LeetCode',
      sources: ['company'],
      group,
      groupBy: { company: group },
      diff: diff as PracticeItem['diff'],
      topic,
      tags: tags ? tags.split(',') : [],
      companies: cos.split(',').map((name) => ({ name, confirmed: true })),
    } satisfies PracticeItem;
  });
