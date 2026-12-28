export const PROBLEMS = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Hash Map',
    timeEstimate: '15 min',
    summary: 'Find two indices in an array whose values add up to a given target.',
    notes: `## Two Sum (Easy)

Given an array of integers \`nums\` and an integer \`target\`, return the **indices** of the two numbers such that they add up to \`target\`.

### Example 1
- Input: \`nums = [2, 7, 11, 15], target = 9\`
- Output: \`[0, 1]\`

### Example 2
- Input: \`nums = [3, 2, 4], target = 6\`
- Output: \`[1, 2]\`

### Constraints
- Only one valid answer exists.
- You may not use the same element twice.

### Discussion Prompts
- Brute force: O(n²) — can we optimize to O(n) using a hash map?
`,
    templates: {
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));
`,
      python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
`,
      java: `import java.util.*;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int need = target - nums[i];
            if (seen.containsKey(need)) return new int[]{ seen.get(need), i };
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9)));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return { seen[need], i };
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    auto res = twoSum(nums, 9);
    cout << "[" << res[0] << ", " << res[1] << "]" << endl;
    return 0;
}
`,
    },
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    category: 'Stack',
    timeEstimate: '15 min',
    summary: 'Determine if a string of brackets (), {}, [] is validly nested and closed.',
    notes: `## Valid Parentheses (Easy)

Given a string \`s\` containing only \`(\`, \`)\`, \`{\`, \`}\`, \`[\`, and \`]\`, determine if the input string is valid.

### Rules
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.

### Examples
- Input: \`"()[]{}"\` → \`true\`
- Input: \`"(]"\` → \`false\`
- Input: \`"{[()]}"\` → \`true\`

### Hints
- Use a stack to track expected closing brackets.
`,
    templates: {
      javascript: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}

console.log(isValid("{[()]}"));
console.log(isValid("(]"));
`,
      python: `def is_valid(s: str) -> bool:
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0

print(is_valid("{[()]}"))
print(is_valid("(]"))
`,
      java: `import java.util.*;

public class Main {
    public static boolean isValid(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(isValid("{[()]}"));
        System.out.println(isValid("(]"));
    }
}
`,
      cpp: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(')');
        else if (c == '{') st.push('}');
        else if (c == '[') st.push(']');
        else {
            if (st.empty() || st.top() != c) return false;
            st.pop();
        }
    }
    return st.empty();
}

int main() {
    cout << boolalpha << isValid("{[()]}") << endl;
    cout << boolalpha << isValid("(]") << endl;
    return 0;
}
`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    category: 'Arrays',
    timeEstimate: '10 min',
    summary: 'Search a sorted array in O(log n) time and return the target index.',
    notes: `## Binary Search (Easy)

Given a sorted array of distinct integers \`nums\` and a \`target\`, return its index if found, otherwise \`-1\`.

### Requirement
- Write an algorithm with **O(log n)** runtime complexity.

### Example
- Input: \`nums = [-1, 0, 3, 5, 9, 12], target = 9\`
- Output: \`4\`

### Edge Cases
- Empty array
- Target smaller than first element or larger than last
- Integer overflow when computing \`mid\` in Java/C++
`,
    templates: {
      javascript: `function search(nums, target) {
  let left = 0, right = nums.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

console.log(search([-1, 0, 3, 5, 9, 12], 9));
`,
      python: `def search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

print(search([-1, 0, 3, 5, 9, 12], 9))
`,
      java: `public class Main {
    public static int search(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        System.out.println(search(new int[]{-1, 0, 3, 5, 9, 12}, 9));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
using namespace std;

int search(vector<int>& nums, int target) {
    int left = 0, right = (int)nums.size() - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> nums = {-1, 0, 3, 5, 9, 12};
    cout << search(nums, 9) << endl;
    return 0;
}
`,
    },
  },
  {
    id: 'max-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    timeEstimate: '25 min',
    summary: 'Use Kadane’s algorithm to find the contiguous subarray with the largest sum.',
    notes: `## Maximum Subarray (Medium)

Given an integer array \`nums\`, find the contiguous subarray with the **largest sum**, and return its sum.

### Example
- Input: \`nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\`
- Output: \`6\` (subarray \`[4, -1, 2, 1]\`)

### Edge Cases
- What if all numbers are negative? (e.g. \`[-5, -2, -8]\` → \`-2\`)

### Target Complexity
- Time: O(n) · Space: O(1)
`,
    templates: {
      javascript: `function maxSubArray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}

console.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
`,
      python: `def max_sub_array(nums):
    current = best = nums[0]
    for num in nums[1:]:
        current = max(num, current + num)
        best = max(best, current)
    return best

print(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))
`,
      java: `public class Main {
    public static int maxSubArray(int[] nums) {
        int current = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            current = Math.max(nums[i], current + nums[i]);
            best = Math.max(best, current);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxSubArray(new int[]{-2, 1, -3, 4, -1, 2, 1, -5, 4}));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int maxSubArray(vector<int>& nums) {
    int current = nums[0], best = nums[0];
    for (int i = 1; i < (int)nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}

int main() {
    vector<int> nums = {-2, 1, -3, 4, -1, 2, 1, -5, 4};
    cout << maxSubArray(nums) << endl;
    return 0;
}
`,
    },
  },
  {
    id: 'longest-substring',
    title: 'Longest Unique Substring',
    difficulty: 'Medium',
    category: 'Sliding Window',
    timeEstimate: '25 min',
    summary: 'Find the length of the longest substring without repeating characters.',
    notes: `## Longest Substring Without Repeating Characters (Medium)

Given a string \`s\`, find the length of the **longest substring** without repeating characters.

### Examples
- Input: \`"abcabcbb"\` → \`3\` (\`"abc"\`)
- Input: \`"bbbbb"\` → \`1\` (\`"b"\`)
- Input: \`"pwwkew"\` → \`3\` (\`"wke"\`)

### Discussion Prompts
- Compare brute force O(n³) vs sliding window O(n).
`,
    templates: {
      javascript: `function lengthOfLongestSubstring(s) {
  const seen = new Map();
  let left = 0, maxLen = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (seen.has(ch) && seen.get(ch) >= left) {
      left = seen.get(ch) + 1;
    }
    seen.set(ch, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }
  return maxLen;
}

console.log(lengthOfLongestSubstring("abcabcbb"));
`,
      python: `def length_of_longest_substring(s: str) -> int:
    seen = {}
    left = max_len = 0
    for right, ch in enumerate(s):
        if ch in seen and seen[ch] >= left:
            left = seen[ch] + 1
        seen[ch] = right
        max_len = max(max_len, right - left + 1)
    return max_len

print(length_of_longest_substring("abcabcbb"))
`,
      java: `import java.util.*;

public class Main {
    public static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> seen = new HashMap<>();
        int left = 0, maxLen = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            if (seen.containsKey(ch) && seen.get(ch) >= left) {
                left = seen.get(ch) + 1;
            }
            seen.put(ch, right);
            maxLen = Math.max(maxLen, right - left + 1);
        }
        return maxLen;
    }

    public static void main(String[] args) {
        System.out.println(lengthOfLongestSubstring("abcabcbb"));
    }
}
`,
      cpp: `#include <iostream>
#include <unordered_map>
#include <string>
#include <algorithm>
using namespace std;

int lengthOfLongestSubstring(string s) {
    unordered_map<char, int> seen;
    int left = 0, maxLen = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char ch = s[right];
        if (seen.count(ch) && seen[ch] >= left) {
            left = seen[ch] + 1;
        }
        seen[ch] = right;
        maxLen = max(maxLen, right - left + 1);
    }
    return maxLen;
}

int main() {
    cout << lengthOfLongestSubstring("abcabcbb") << endl;
    return 0;
}
`,
    },
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    category: 'Strings & Hashing',
    timeEstimate: '25 min',
    summary: 'Group strings that share the exact same letter counts together.',
    notes: `## Group Anagrams (Medium)

Given an array of strings \`strs\`, group the **anagrams** together.

### Example
- Input: \`["eat", "tea", "tan", "ate", "nat", "bat"]\`
- Output: \`[["eat","tea","ate"], ["tan","nat"], ["bat"]]\`

### Follow-up
- Can you avoid sorting each string (O(k log k)) and use a 26-letter frequency key instead?
`,
    templates: {
      javascript: `function groupAnagrams(strs) {
  const map = new Map();
  for (const word of strs) {
    const key = word.split('').sort().join('');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(word);
  }
  return Array.from(map.values());
}

console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
`,
      python: `from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for word in strs:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
`,
      java: `import java.util.*;

public class Main {
    public static List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String w : strs) {
            char[] chars = w.toCharArray();
            Arrays.sort(chars);
            String key = new String(chars);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
        }
        return new ArrayList<>(map.values());
    }

    public static void main(String[] args) {
        System.out.println(groupAnagrams(new String[]{"eat","tea","tan","ate","nat","bat"}));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

int main() {
    vector<string> strs = {"eat", "tea", "tan", "ate", "nat", "bat"};
    unordered_map<string, vector<string>> groups;
    for (string w : strs) {
        string key = w;
        sort(key.begin(), key.end());
        groups[key].push_back(w);
    }
    for (auto& p : groups) {
        cout << "[ ";
        for (auto& w : p.second) cout << w << " ";
        cout << "]" << endl;
    }
    return 0;
}
`,
    },
  },
];
