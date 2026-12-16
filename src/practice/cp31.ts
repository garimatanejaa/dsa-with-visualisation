import type { PracticeItem } from './types';

/**
 * TLE Eliminators CP-31 sheet: 31 Codeforces problems per rating.
 * Problem ids read from the community mirror at github.com/abhay-byte/DSA (questions/CP-31),
 * because the official page at tleeliminators.com/cp31 could not be read automatically.
 * Format: "@rating" followed by contestId:index codes.
 */
const RAW = `
@800 1903:A 1901:A 1900:A 1899:A 1896:A 1890:A 1881:A 1878:A 1877:A 1873:C 1866:A 1862:B 1859:A 1858:A 1857:A 1853:A 1845:A 1837:A 1834:A 1831:A 1829:B 1814:A 1806:A 1805:A 1791:C 1789:A 1788:A 1783:A 1777:A 1766:A 1761:A
@900 1904:A 1883:B 1878:C 1875:A 1869:A 1855:B 1850:D 1837:B 1828:B 1807:D 1794:B 1726:A 1696:B 1679:A 1675:B 1666:D 1665:B 1624:B 1607:B 1606:A 1593:B 1582:B 1559:A 1543:A 1537:B 1475:A 1471:A 1440:B 1380:A 1373:B 1374:B
@1000 1913:B 1883:C 1876:A 1859:B 1849:B 1840:C 1831:B 1791:D 1765:M 1744:C 1725:B 1715:B 1704:B 1691:B 1690:D 1659:A 1632:B 1620:B 1614:B 1567:B 1506:C 1485:A 1474:B 1447:B 1438:B 1418:A 1411:B 1374:C 1362:A 1312:B 1155:A
@1100 1917:B 1914:C 1904:B 1899:C 1899:B 1891:B 1873:E 1869:B 1850:E 1842:B 1832:B 1827:A 1826:B 1821:B 1820:B 1807:G 1797:B 1791:G 1791:E 1780:B 1742:D 1731:B 1708:B 1682:B 1673:B 1669:F 1656:B 1631:B 1618:C 1610:B 1511:C
@1200 1914:D 1909:B 1872:D 1857:C 1848:B 1832:C 1808:B 1793:C 1790:D 1742:E 1734:C 1729:D 1704:C 1703:E 1692:E 1679:B 1671:C 1635:C 1594:C 1582:C 1541:B 1539:C 1536:B 1527:B 1520:D 1514:B 1504:B 1497:B 1487:B 1433:D 1420:B
@1300 1931:D 1927:D 1915:E 1881:D 1879:C 1857:D 1846:E 1794:C 1775:B 1703:F 1676:G 1669:H 1612:C 1601:A 1561:C 1498:B 1470:A 1459:B 1372:B 1366:B 1364:B 1360:D 1294:C 1285:B 1237:B 1178:B 1119:B 1077:C 862:B 808:B 665:C
@1400 1931:E 1919:C 1907:D 1904:C 1883:G 1878:E 1837:D 1830:A 1771:B 1759:D 1714:E 1701:C 1692:G 1648:A 1634:B 1520:E 1519:C 1513:B 1475:C 1374:D 1362:C 1350:B 1320:A 1215:B 1195:C 1183:D 1167:C 1167:B 1143:C 1110:B 414:B
@1500 1915:F 1891:C 1881:E 1872:E 1795:C 1776:L 1673:C 1659:C 1646:C 1516:B 1486:B 1466:D 1418:C 1416:A 1404:A 1338:A 1332:C 1325:C 1323:B 1201:B 1139:C 1133:D 1106:D 1101:C 1084:C 982:C 976:C 960:B 891:A 845:C 276:C
@1600 1920:C 1907:E 1886:C 1856:C 1843:E 1833:E 1829:G 1798:D 1795:D 1781:C 1778:C 1775:C 1741:E 1730:B 1702:E 1698:D 1660:D 1633:D 1610:C 1555:D 1537:E 1528:A 1498:C 1475:E 1458:A 1407:C 1398:C 1389:B 1349:A 1336:A 1305:C
@1700 2050:F 2041:D 2018:C 2006:A 1999:G 1983:D 1982:D 1948:D 1931:F 1893:B 1879:D 1833:F 1829:H 1826:D 1822:G 1792:D 1777:C 1760:G 1735:D 1731:C 1715:C 1709:D 1695:C 1692:H 1690:F 1625:C 1598:D 1594:D 1557:C 1528:B 1516:C
`;


/** Names, topics and our own one-line summaries for problems that have a lesson. */
const META: Record<string, { title: string; topic: string; tags: string[]; summary: string }> = {
  '1903A': { title: 'Halloumi Boxes', topic: 'sorting', tags: ['observation', 'sorting'], summary: 'Reversals of length at most k: when can they sort the array?' },
  '1901A': { title: 'Line Trip', topic: 'greedy', tags: ['greedy', 'gaps'], summary: 'Smallest tank for a round trip with refills along a line.' },
  '1900A': { title: 'Cover in Water', topic: 'greedy', tags: ['observation', 'strings'], summary: 'Fewest pours when a cell between two full cells fills itself.' },
  '1899A': { title: 'Game with Integers', topic: 'recursion-backtracking', tags: ['games', 'math'], summary: 'A ±1 game won by landing on a multiple of 3.' },
  '1896A': { title: 'Jagged Swaps', topic: 'sorting', tags: ['observation', 'sorting'], summary: 'Swap a peak with its right neighbour: can the permutation be sorted?' },
  '1890A': { title: "Doremy's Paint 3", topic: 'arrays-hashing', tags: ['counting', 'math'], summary: 'Reorder so every adjacent pair has the same sum.' },
  '1878A': { title: 'How Much Does Daytona Cost?', topic: 'arrays-hashing', tags: ['observation'], summary: 'Is there a block where k is strictly the most common value?' },
  '1873C': { title: 'Target Practice', topic: 'arrays-hashing', tags: ['grid', 'implementation'], summary: 'Score arrows on a 10×10 target of square rings.' },
  '1866A': { title: 'Ambitious Kid', topic: 'greedy', tags: ['greedy', 'math'], summary: 'Fewest ±1 steps to make the product of an array zero.' },
  '1858A': { title: 'Buttons', topic: 'greedy', tags: ['games', 'greedy'], summary: 'Two players, private and shared buttons: who runs out first?' },
  '1853A': { title: 'Desorting', topic: 'arrays-hashing', tags: ['math', 'observation'], summary: 'Fewest moves to break a sorted array, where a move shifts a prefix up and the rest down.' },
  '1845A': { title: 'Forbidden Integer', topic: 'greedy', tags: ['constructive', 'math'], summary: 'Build n from numbers 1..k with one value banned.' },
  '1837A': { title: 'Grasshopper on a Line', topic: 'greedy', tags: ['constructive', 'math'], summary: 'Reach x in fewest jumps that are not multiples of k.' },
  '1834A': { title: 'Unit Array', topic: 'greedy', tags: ['greedy', 'counting'], summary: 'Flip ±1 signs so the sum is non-negative and the product is 1.' },
  '1831A': { title: 'Twin Permutations', topic: 'arrays-hashing', tags: ['constructive'], summary: 'Pick a permutation b so that a + b never decreases.' },
  '1829B': { title: 'Blank Space', topic: 'sliding-window', tags: ['implementation'], summary: 'Longest run of zeros in a binary array.' },
  '1814A': { title: 'Coins', topic: 'greedy', tags: ['math', 'parity'], summary: 'Pay n with 2-coins and k-coins, with values up to 10^18.' },
  '1805A': { title: 'We Need the Zero', topic: 'arrays-hashing', tags: ['bit manipulation'], summary: 'XOR one value into every element so the total XOR becomes 0.' },
  '1791C': { title: 'Prepend and Append', topic: 'two-pointers', tags: ['two pointers', 'strings'], summary: 'Undo "0 on one end, 1 on the other" to find the shortest start.' },
  '1789A': { title: "Serval and Mocha's Array", topic: 'arrays-hashing', tags: ['math', 'gcd'], summary: 'Reorder so every prefix GCD is at most its length.' },
  '1788A': { title: 'One and Two', topic: 'arrays-hashing', tags: ['prefix count'], summary: 'Split a 1-and-2 sequence so both products match.' },
  '1783A': { title: 'Make it Beautiful', topic: 'greedy', tags: ['constructive', 'sorting'], summary: 'Order so no element equals the sum before it.' },
  '1777A': { title: 'Everybody Likes Good Arrays!', topic: 'greedy', tags: ['greedy', 'parity'], summary: 'Fewest merges to make neighbours alternate odd and even.' },
  '1766A': { title: 'Extremely Round', topic: 'arrays-hashing', tags: ['math', 'counting'], summary: 'Count numbers up to n with exactly one non-zero digit.' },
  '1862B': { title: 'Sequence Game', topic: 'greedy', tags: ['constructive'], summary: 'Rebuild a sequence from what a "keep if not smaller" filter left.' },
  '1859A': { title: 'United We Stand', topic: 'greedy', tags: ['constructive', 'math'], summary: 'Split into two groups so nothing in one divides anything in the other.' },
  '1857A': { title: 'Array Coloring', topic: 'arrays-hashing', tags: ['math', 'parity'], summary: 'Split into two colours whose sums have the same parity.' },
  '1904A': { title: 'Forked!', topic: 'arrays-hashing', tags: ['implementation', 'sets'], summary: 'Count squares from which a custom knight attacks both king and queen.' },
  '1883B': { title: 'Chemistry', topic: 'arrays-hashing', tags: ['strings', 'counting'], summary: 'Delete k letters so the rest can form a palindrome.' },
  '1875A': { title: 'Jellyfish and Undertale', topic: 'greedy', tags: ['greedy'], summary: 'Make a capped countdown timer last as long as possible.' },
  '1869A': { title: 'Make It Zero', topic: 'arrays-hashing', tags: ['bit manipulation', 'constructive'], summary: 'Zero an array with block-XOR operations, at most 8.' },
  '1855B': { title: 'Longest Divisors Interval', topic: 'arrays-hashing', tags: ['math', 'number theory'], summary: 'Longest run of consecutive numbers that all divide n.' },
  '1850D': { title: 'Balanced Round', topic: 'sorting', tags: ['sorting', 'greedy'], summary: 'Fewest deletions so sorted neighbours differ by at most k.' },
  '1837B': { title: 'Comparison String', topic: 'arrays-hashing', tags: ['strings', 'greedy'], summary: 'Fewest distinct values that fit a string of < and > signs.' },
  '1807D': { title: 'Odd Queries', topic: 'arrays-hashing', tags: ['prefix sums'], summary: 'Is the sum odd after replacing a range with k? Answer many queries.' },
  '1794B': { title: 'Not Dividing', topic: 'greedy', tags: ['constructive', 'math'], summary: 'Add small amounts so no element is divisible by the one before.' },
  '1726A': { title: 'Mainak and Array', topic: 'arrays-hashing', tags: ['greedy', 'case analysis'], summary: 'One block rotation to maximise last minus first.' },
  '1696B': { title: 'NIT Destroys the Universe', topic: 'arrays-hashing', tags: ['greedy', 'mex'], summary: 'Fewest mex operations to turn the array into zeros.' },
  '1679A': { title: 'AvtoBus', topic: 'greedy', tags: ['math', 'greedy'], summary: 'Fewest and most buses of 4 and 6 wheels for n wheels.' },
  '1666D': { title: 'Deletive Editing', topic: 'two-pointers', tags: ['strings', 'greedy'], summary: 'Delete first copies of called letters to reach a target word.' },
  '1624B': { title: 'Make AP', topic: 'arrays-hashing', tags: ['math'], summary: 'Scale one of three numbers so they form an arithmetic progression.' },
  '1607B': { title: 'Odd Grasshopper', topic: 'arrays-hashing', tags: ['math', 'patterns'], summary: 'Where a parity-driven grasshopper lands after 10^14 jumps.' },
  '1606A': { title: 'AB Balance', topic: 'arrays-hashing', tags: ['strings'], summary: 'Fewest edits so "ab" and "ba" appear equally often.' },
  '1582B': { title: 'Luntik and Subsequences', topic: 'recursion-backtracking', tags: ['combinatorics'], summary: 'Count subsequences whose sum is the total minus 1.' },
  '1559A': { title: 'Mocha and Math', topic: 'arrays-hashing', tags: ['bit manipulation'], summary: 'Smallest possible maximum after mirrored AND operations.' },
  '1543A': { title: 'Exciting Bets', topic: 'arrays-hashing', tags: ['math', 'gcd'], summary: 'Shift two numbers together to make their gcd as large as possible.' },
  '1537B': { title: 'Bad Boy', topic: 'greedy', tags: ['constructive', 'grid'], summary: 'Place two items in a grid to make a round trip as long as possible.' },
  '1475A': { title: 'Odd Divisor', topic: 'arrays-hashing', tags: ['math', 'bit manipulation'], summary: 'Does a huge number have an odd divisor above 1?' },
  '1471A': { title: 'Strange Partition', topic: 'greedy', tags: ['math'], summary: 'Smallest and largest sum of rounded-up shares after merging neighbours.' },
  '1440B': { title: 'Sum of Medians', topic: 'greedy', tags: ['sorting'], summary: 'Group a sorted list to make the sum of medians as large as possible.' },
  '1380A': { title: 'Three Indices', topic: 'arrays-hashing', tags: ['brute force', 'constructive'], summary: 'Find an up-then-down triple in a permutation.' },
  '1373B': { title: '01 Game', topic: 'greedy', tags: ['games'], summary: 'Who wins when players delete neighbouring 0-1 pairs?' },
  '1374B': { title: 'Multiply by 2, divide by 6', topic: 'arrays-hashing', tags: ['math'], summary: 'Fewest doublings and divisions by 6 to reach 1.' },
  '1876A': { title: 'Helmets in Night Light', topic: 'greedy', tags: ['sorting'], summary: 'Cheapest way to spread news when sharers have prices and limits.' },
  '1831B': { title: 'Array merging', topic: 'arrays-hashing', tags: ['runs'], summary: 'Longest block of equal values in a merge of two arrays.' },
  '1744C': { title: 'Traffic Light', topic: 'arrays-hashing', tags: ['strings', 'cycles'], summary: 'Worst-case wait for green when you do not know your place in the cycle.' },
  '1715B': { title: 'Beautiful Array', topic: 'greedy', tags: ['constructive', 'math'], summary: 'Build an array with a given total and a given sum of floors.' },
  '1704B': { title: 'Luke is a Foodie', topic: 'greedy', tags: ['segments'], summary: 'Fewest changes so every pile is within x of your value.' },
  '1690D': { title: 'Black and White Stripe', topic: 'sliding-window', tags: ['prefix sums'], summary: 'Fewest repaints to get k black cells in a row.' },
  '1659A': { title: 'Red Versus Blue', topic: 'greedy', tags: ['constructive'], summary: 'Arrange two letters so the longest run is as short as possible.' },
  '1632B': { title: 'Roof Construction', topic: 'greedy', tags: ['bit manipulation', 'constructive'], summary: 'Order 0 to n−1 to make the largest neighbour XOR small.' },
  '1620B': { title: 'Triangles on a Rectangle', topic: 'greedy', tags: ['geometry'], summary: 'Biggest triangle with two corners on one side of a rectangle.' },
  '1614B': { title: 'Divan and a New Project', topic: 'greedy', tags: ['sorting', 'constructive'], summary: 'Place buildings so busy ones sit closest to the headquarters.' },
  '1567B': { title: 'MEXor Mixup', topic: 'arrays-hashing', tags: ['bit manipulation'], summary: 'Shortest array with a given MEX and a given XOR.' },
  '1506C': { title: 'Double-ended Strings', topic: 'dynamic-programming', tags: ['strings'], summary: 'Fewest end deletions to make two strings equal.' },
  '1485A': { title: 'Add and Divide', topic: 'greedy', tags: ['brute force', 'math'], summary: 'Fewest increments and divisions to bring a down to 0.' },
  '1474B': { title: 'Different Divisors', topic: 'arrays-hashing', tags: ['math', 'primes'], summary: 'Smallest number whose divisors are all at least d apart.' },
  '1447B': { title: 'Numbers Box', topic: 'greedy', tags: ['math', 'parity'], summary: 'Largest grid sum when you can flip signs of neighbouring pairs.' },
  '1438B': { title: 'Valerii Against Everyone', topic: 'arrays-hashing', tags: ['hashing', 'powers of two'], summary: 'Do two disjoint subarrays of powers of two have equal sums?' },
  '1418A': { title: 'Buying Torches', topic: 'greedy', tags: ['math'], summary: 'Fewest trades to get enough sticks and coal for k torches.' },
  '1411B': { title: 'Fair Numbers', topic: 'arrays-hashing', tags: ['math', 'brute force'], summary: 'Smallest number at least n that every non-zero digit divides.' },
  '1374C': { title: 'Move Brackets', topic: 'stacks-queues', tags: ['strings', 'greedy'], summary: 'Fewest moves to the ends to make brackets valid.' },
  '1362A': { title: 'Johnny and Ancient Computer', topic: 'arrays-hashing', tags: ['math', 'bit manipulation'], summary: 'Fewest multiply or divide steps by 2, 4 or 8 to turn a into b.' },
  '1312B': { title: 'Bogosort', topic: 'sorting', tags: ['constructive'], summary: 'Reorder so that index minus value is different everywhere.' },
  '1155A': { title: 'Reverse a Substring', topic: 'arrays-hashing', tags: ['strings', 'greedy'], summary: 'One reversal that makes a string smaller, or NO.' },
  '1765M': { title: 'Minimum LCM', topic: 'arrays-hashing', tags: ['math', 'number theory'], summary: 'Split n into two parts with the smallest lcm.' },
  '1691B': { title: 'Shoe Shuffling', topic: 'greedy', tags: ['constructive'], summary: 'Swap shoes so nobody keeps theirs and nobody gets a smaller size.' },
  '1859B': { title: 'Olya and Game with Arrays', topic: 'greedy', tags: ['math'], summary: 'Move one number per array to maximise the sum of minimums.' },
  '1791D': { title: 'Distinct Split', topic: 'arrays-hashing', tags: ['strings', 'prefix counts'], summary: 'Cut a string to maximise distinct letters on both sides.' },
  '1840C': { title: 'Ski Resort', topic: 'two-pointers', tags: ['counting', 'runs'], summary: 'Count blocks of at least k days that are all cold enough.' },
  '1725B': { title: 'Basketball Together', topic: 'greedy', tags: ['sorting'], summary: 'Form as many winning teams as possible from players of different power.' },
  '1917B': { title: 'Erase First or Second Letter', topic: 'arrays-hashing', tags: ['strings', 'counting'], summary: 'Count the different strings you get by deleting the first or second letter.' },
  '1914C': { title: 'Quests', topic: 'greedy', tags: ['prefix sums'], summary: 'Best experience from k quest completions with first-time and repeat rewards.' },
  '1904B': { title: 'Collecting Game', topic: 'sorting', tags: ['prefix sums', 'greedy'], summary: 'For each start, how many elements can you absorb as your score grows?' },
  '1899C': { title: 'Yarik and Array', topic: 'dynamic-programming', tags: ['kadane'], summary: 'Maximum subarray sum where neighbours alternate odd and even.' },
  '1899B': { title: '250 Thousand Tons of TNT', topic: 'arrays-hashing', tags: ['prefix sums', 'divisors'], summary: 'Split boxes into equal trucks to maximise the weight gap.' },
  '1873E': { title: 'Building an Aquarium', topic: 'binary-search', tags: ['binary search on answer'], summary: 'Tallest tank you can fill with a limited amount of water.' },
  '1869B': { title: '2D Traveling', topic: 'graphs', tags: ['greedy', 'manhattan distance'], summary: 'Cheapest route when flights between major cities are free.' },
  '1850E': { title: 'Cardboard for Pictures', topic: 'binary-search', tags: ['binary search on answer', 'overflow'], summary: 'Find the border width that uses exactly the given cardboard.' },
  '1842B': { title: 'Tenzing and Books', topic: 'greedy', tags: ['bitmasks', 'greedy'], summary: 'Read from three stacks so the OR of ratings is exactly x.' },
  '1827A': { title: 'Counting Orders', topic: 'sorting', tags: ['combinatorics', 'two pointers'], summary: 'Count arrangements of a that beat b at every position.' },
  '1826B': { title: 'Lunatic Never Content', topic: 'arrays-hashing', tags: ['gcd', 'math'], summary: 'Largest x that turns the array into a palindrome modulo x.' },
  '1821B': { title: 'Sort the Subarray', topic: 'two-pointers', tags: ['two pointers', 'sorting'], summary: 'Find the longest segment whose sorting gives the new array.' },
  '1820B': { title: 'All-Ones Rectangle in Shifted Rows', topic: 'arrays-hashing', tags: ['math', 'strings'], summary: 'Largest rectangle of ones when each row shifts the string right.' },
  '1797B': { title: 'Li Hua and Pattern', topic: 'arrays-hashing', tags: ['parity', 'matrices'], summary: 'Make a grid match its 180-degree rotation in exactly k flips.' },
  '1791E': { title: 'Negatives and Positives', topic: 'greedy', tags: ['parity', 'greedy'], summary: 'Flip signs of neighbouring pairs to maximise the sum.' },
  '1780B': { title: 'GCD Partition', topic: 'arrays-hashing', tags: ['gcd', 'prefix sums'], summary: 'Split the array to maximise the gcd of piece sums.' },
  '1742D': { title: 'Coprime', topic: 'arrays-hashing', tags: ['gcd', 'small values'], summary: 'Largest index sum of a coprime pair, using the small value range.' },
  '1731B': { title: 'Kill Demodogs', topic: 'dynamic-programming', tags: ['math', 'modular inverse'], summary: 'Best right-or-down path on an i·j grid, in closed form.' },
  '1708B': { title: 'Difference of GCDs', topic: 'greedy', tags: ['constructive', 'gcd'], summary: 'Build an array in a range so every gcd with its index differs.' },
  '1682B': { title: 'AND Sorting', topic: 'arrays-hashing', tags: ['bitmasks', 'permutations'], summary: 'Largest X that still lets swaps with AND equal to X sort the array.' },
  '1673B': { title: 'Perfectly Balanced String', topic: 'sliding-window', tags: ['strings', 'periodicity'], summary: 'Check that every substring keeps letter counts within one of each other.' },
  '1656B': { title: 'Subtract Operation', topic: 'two-pointers', tags: ['math', 'two pointers'], summary: 'Decide if removals and subtractions can leave exactly k.' },
  '1631B': { title: 'Fun with Even Subarrays', topic: 'greedy', tags: ['greedy', 'doubling'], summary: 'Fewest block copies to make every element equal.' },
  '1618C': { title: 'Paint the Array', topic: 'arrays-hashing', tags: ['gcd'], summary: 'Pick d so divisible and non-divisible elements alternate.' },
  '1610B': { title: 'Kalindrome Array', topic: 'two-pointers', tags: ['two pointers', 'palindromes'], summary: 'Delete copies of one value to make a palindrome.' },
  '1511C': { title: 'Yet Another Card Deck', topic: 'arrays-hashing', tags: ['simulation', 'small alphabet'], summary: 'Move-to-front queries on a deck with only 50 colours.' },
  '1914D': { title: 'Three Activities', topic: 'greedy', tags: ['top-k', 'greedy'], summary: 'Pick three different days to maximise friends across three activities.' },
  '1909B': { title: 'Make Almost Equal With Mod', topic: 'arrays-hashing', tags: ['bits', 'math'], summary: 'Find k so remainders take exactly two values.' },
  '1872D': { title: 'Plus Minus Permutation', topic: 'greedy', tags: ['math', 'lcm'], summary: 'Best signed sum over multiples of x and y, in closed form.' },
  '1857C': { title: 'Restore from Pairwise Minimums', topic: 'sorting', tags: ['sorting', 'constructive'], summary: 'Rebuild an array from the shuffled minimums of all pairs.' },
  '1848B': { title: 'Vika and the Bridge', topic: 'greedy', tags: ['gaps', 'greedy'], summary: 'Repaint one plank to shrink the longest step on one colour.' },
  '1832C': { title: 'Contrast Value', topic: 'arrays-hashing', tags: ['peaks and valleys'], summary: 'Shortest subsequence keeping the sum of neighbour differences.' },
  '1808B': { title: 'Playing in a Casino', topic: 'sorting', tags: ['sorting', 'contribution'], summary: 'Sum Manhattan distances over all pairs of cards.' },
  '1793C': { title: 'Dora and Search', topic: 'two-pointers', tags: ['two pointers', 'permutations'], summary: 'Find a segment whose ends are neither its minimum nor maximum.' },
  '1790D': { title: 'Matryoshkas', topic: 'sorting', tags: ['counting', 'sorting'], summary: 'Fewest consecutive-size doll sets that explain the mixed sizes.' },
  '1742E': { title: 'Scuza', topic: 'binary-search', tags: ['prefix max', 'binary search'], summary: 'How high each leg length can climb, using prefix maximums.' },
  '1734C': { title: 'Removing Smallest Multiples', topic: 'greedy', tags: ['harmonic series', 'greedy'], summary: 'Cheapest way to remove numbers by paying for their smallest multiple.' },
  '1729D': { title: 'Friends and the Restaurant', topic: 'two-pointers', tags: ['two pointers', 'sorting'], summary: 'Most pairs of friends whose budgets cover their spending.' },
  '1704C': { title: 'Virus', topic: 'greedy', tags: ['greedy', 'sorting'], summary: 'Protect houses in a circle to keep the most from infection.' },
  '1703E': { title: 'Mirror Grid', topic: 'arrays-hashing', tags: ['matrices', 'symmetry'], summary: 'Fewest flips so the grid looks the same after every rotation.' },
  '1692E': { title: 'Binary Deque', topic: 'sliding-window', tags: ['sliding window'], summary: 'Fewest removals from the ends to leave a sum of exactly s.' },
  '1679B': { title: 'Stone Age Problem', topic: 'arrays-hashing', tags: ['lazy updates'], summary: 'Point and assign-all updates with the sum after each query.' },
  '1671C': { title: 'Dolce Vita', topic: 'sorting', tags: ['prefix sums', 'math'], summary: 'Total packs bought as prices rise every day.' },
  '1635C': { title: 'Differential Sorting', topic: 'greedy', tags: ['constructive'], summary: 'Use a_y minus a_z writes to sort the array, or show it is impossible.' },
  '1594C': { title: 'Make Them Equal', topic: 'greedy', tags: ['multiples', 'constructive'], summary: 'Fewest choices of x to turn every character into c.' },
  '1582C': { title: 'Grandma Capa Knits a Scarf', topic: 'two-pointers', tags: ['two pointers', 'palindromes'], summary: 'Erase copies of one letter to make a palindrome.' },
  '1541B': { title: 'Pleasant Pairs', topic: 'arrays-hashing', tags: ['math', 'harmonic sum'], summary: 'Count pairs whose value product equals their index sum.' },
  '1539C': { title: 'Stable Groups', topic: 'greedy', tags: ['sorting', 'greedy'], summary: 'Add up to k students to merge level groups as much as possible.' },
  '1536B': { title: 'Prinzessin der Verurteilung', topic: 'arrays-hashing', tags: ['strings', 'brute force'], summary: 'Shortest, then smallest, string that is not a substring.' },
  '1520D': { title: 'Same Differences', topic: 'arrays-hashing', tags: ['hashing', 'counting'], summary: 'Count pairs with equal value minus index.' },
  '1514B': { title: 'AND 0, Sum Big', topic: 'greedy', tags: ['bitmasks', 'combinatorics'], summary: 'Count max-sum arrays whose AND is zero.' },
  '1504B': { title: 'Flip the Bits', topic: 'greedy', tags: ['prefix', 'greedy'], summary: 'Flip balanced prefixes to turn one binary string into another.' },
  '1497B': { title: 'M-arrays', topic: 'arrays-hashing', tags: ['remainders', 'greedy'], summary: 'Fewest arrays where neighbours sum to a multiple of m.' },
  '1487B': { title: 'Cat Cycle', topic: 'greedy', tags: ['math', 'simulation'], summary: 'Where a cat sleeps after k hours, skipping when it meets the other cat.' },
  '1433D': { title: 'Districts Connection', topic: 'graphs', tags: ['constructive', 'trees'], summary: 'Build a spanning tree with no road inside one gang.' },
  '1420B': { title: 'Rock and Lever', topic: 'arrays-hashing', tags: ['bitmasks', 'counting'], summary: 'Count pairs where AND is at least XOR.' },
  '1931D': { title: 'Divisible Pairs', topic: 'arrays-hashing', tags: ['hashing', 'remainders'], summary: 'Count pairs whose sum and difference are multiples of x and y.' },
  '1927D': { title: 'Find the Different Ones!', topic: 'arrays-hashing', tags: ['precomputation', 'queries'], summary: 'Two positions with different values in each query range.' },
  '1915E': { title: 'Romantic Glasses', topic: 'arrays-hashing', tags: ['prefix sums', 'sorting'], summary: 'A block where odd and even positions hold equal totals.' },
  '1881D': { title: 'Divide and Equalize', topic: 'arrays-hashing', tags: ['number theory', 'sieve'], summary: 'Move divisors between elements to make them all equal.' },
  '1879C': { title: 'Make it Alternating', topic: 'greedy', tags: ['combinatorics', 'strings'], summary: 'Fewest deletions to alternate a binary string, and how many ways.' },
  '1857D': { title: 'Strong Vertices', topic: 'graphs', tags: ['math', 'graphs'], summary: 'Vertices that reach every other vertex under an inequality rule.' },
  '1794C': { title: 'Scoring Subsequences', topic: 'binary-search', tags: ['greedy', 'binary search'], summary: 'Longest best-scoring subsequence for every prefix.' },
  '1775B': { title: 'Gardener and the Array', topic: 'arrays-hashing', tags: ['bitmasks', 'counting'], summary: 'Two different subsequences with the same OR.' },
  '1703F': { title: 'Yet Another Problem About Pairs Satisfying an Inequality', topic: 'arrays-hashing', tags: ['prefix sums'], summary: 'Count pairs with a_i < i < a_j < j.' },
  '1676G': { title: 'White-Black Balanced Subtrees', topic: 'trees', tags: ['trees', 'subtree sums'], summary: 'Count subtrees with equal white and black vertices.' },
  '1669H': { title: 'Maximal AND', topic: 'greedy', tags: ['bitmasks', 'greedy'], summary: 'Turn on at most k bits to maximise the AND.' },
  '1612C': { title: 'Chat Ban', topic: 'binary-search', tags: ['binary search', 'math'], summary: 'How many emote messages get posted before a ban.' },
  '1601A': { title: 'Array Elimination', topic: 'greedy', tags: ['bitmasks', 'number theory'], summary: 'Group sizes that can clear the array with AND subtraction.' },
  '1561C': { title: 'Deep Down Below', topic: 'greedy', tags: ['sorting', 'greedy'], summary: 'Lowest starting power to clear every cave in the best order.' },
  '1498B': { title: 'Box Fitting', topic: 'greedy', tags: ['bitmasks', 'greedy'], summary: 'Fewest rows to pack power-of-two widths.' },
  '1470A': { title: 'Strange Birthday Party', topic: 'greedy', tags: ['sorting', 'greedy'], summary: 'Cheapest mix of presents and cash for all friends.' },
  '1459B': { title: 'Move and Turn', topic: 'recursion-backtracking', tags: ['math'], summary: 'End points of a robot that turns after every step.' },
  '1372B': { title: 'Omkar and Last Class of Math', topic: 'arrays-hashing', tags: ['number theory'], summary: 'Split n into two parts with the smallest lcm.' },
  '1366B': { title: 'Shuffle', topic: 'greedy', tags: ['intervals'], summary: 'Positions a 1 can reach through range swaps.' },
  '1364B': { title: 'Most socially-distanced subsequence', topic: 'greedy', tags: ['greedy'], summary: 'Shortest subsequence with the largest sum of jumps.' },
  '1294C': { title: 'Product of Three Numbers', topic: 'arrays-hashing', tags: ['number theory'], summary: 'Three different factors whose product is n.' },
  '1285B': { title: 'Just Eat It!', topic: 'arrays-hashing', tags: ['prefix sums'], summary: 'Is the whole array better than every smaller block?' },
  '1237B': { title: 'Balanced Tunnel', topic: 'arrays-hashing', tags: ['running max'], summary: 'Count cars that overtook someone in a tunnel.' },
  '1178B': { title: 'WOW Factor', topic: 'arrays-hashing', tags: ['prefix counts', 'strings'], summary: 'Count wow subsequences where vv stands for w.' },
  '1119B': { title: 'Alyona and a Narrow Fridge', topic: 'binary-search', tags: ['binary search', 'sorting'], summary: 'Most bottles that fit in a two-column fridge.' },
  '1077C': { title: 'Good Array', topic: 'arrays-hashing', tags: ['math', 'maximum'], summary: 'Indices whose removal leaves one element equal to the rest.' },
  '862B': { title: 'Mahmoud and Ehab and the bipartiteness', topic: 'graphs', tags: ['trees', 'bipartite'], summary: 'Most edges to add to a tree while staying bipartite.' },
  '808B': { title: 'Average Sleep Time', topic: 'sliding-window', tags: ['sliding window'], summary: 'Average total over every k-day window.' },
  '665C': { title: 'Simple Strings', topic: 'greedy', tags: ['strings', 'greedy'], summary: 'Fewest changes so no two neighbours match.' },
};

/** Ratings whose lists we haven't been able to read yet. */
export const CP31_PENDING = [1700, 1800, 1900].filter((r) => !RAW.includes(`@${r} `));

function parse(): PracticeItem[] {
  const out: PracticeItem[] = [];
  for (const line of RAW.trim().split('\n')) {
    const [head, ...codes] = line.trim().split(/\s+/);
    const rating = Number(head.slice(1));
    codes.forEach((code) => {
      const [contest, index] = code.split(':');
      const m = META[code.replace(':', '')];
      out.push({
        id: `cf-${contest}${index}`,
        title: m ? `${m.title} (CF ${contest}${index})` : `Codeforces ${contest}${index}`,
        url: `https://codeforces.com/problemset/problem/${contest}/${index}`,
        platform: 'Codeforces',
        sources: ['cp31'],
        group: `Rating ${rating}`,
        rating,
        diff: rating <= 1000 ? 'Easy' : rating <= 1400 ? 'Medium' : 'Hard',
        tags: m?.tags ?? [],
        ...(m ? { topic: m.topic, summary: m.summary } : {}),
      });
    });
  }
  return out;
}

export const CP31: PracticeItem[] = parse();
