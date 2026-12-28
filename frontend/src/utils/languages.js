export const LANGUAGES = {
  javascript: {
    id: 63,
    name: 'JavaScript',
    short: 'JS',
    monacoId: 'javascript',
    extension: 'js',
    badgeColor: '#fbbf24',
    starterCode: `// Two Sum - Interview Starter
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));
`,
  },
  python: {
    id: 71,
    name: 'Python',
    short: 'PY',
    monacoId: 'python',
    extension: 'py',
    badgeColor: '#38bdf8',
    starterCode: `# Two Sum - Interview Starter
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
`,
  },
  java: {
    id: 62,
    name: 'Java',
    short: 'JAVA',
    monacoId: 'java',
    extension: 'java',
    badgeColor: '#fb923c',
    starterCode: `import java.util.*;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{ seen.get(complement), i };
            }
            seen.put(nums[i], i);
        }
        return new int[]{};
    }

    public static void main(String[] args) {
        int[] result = twoSum(new int[]{2, 7, 11, 15}, 9);
        System.out.println(Arrays.toString(result));
    }
}
`,
  },
  cpp: {
    id: 54,
    name: 'C++',
    short: 'C++',
    monacoId: 'cpp',
    extension: 'cpp',
    badgeColor: '#818cf8',
    starterCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int complement = target - nums[i];
        if (seen.count(complement)) {
            return { seen[complement], i };
        }
        seen[nums[i]] = i;
    }
    return {};
}

int main() {
    vector<int> nums = {2, 7, 11, 15};
    vector<int> result = twoSum(nums, 9);
    cout << "[" << result[0] << ", " << result[1] << "]" << endl;
    return 0;
}
`,
  },
  c: {
    id: 50,
    name: 'C',
    short: 'C',
    monacoId: 'c',
    extension: 'c',
    badgeColor: '#60a5fa',
    starterCode: `#include <stdio.h>

int main() {
    int nums[] = {2, 7, 11, 15};
    int target = 9;
    int n = 4;

    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] + nums[j] == target) {
                printf("[%d, %d]\\n", i, j);
                return 0;
            }
        }
    }
    printf("[]\\n");
    return 0;
}
`,
  },
  rust: {
    id: 73,
    name: 'Rust',
    short: 'RS',
    monacoId: 'rust',
    extension: 'rs',
    badgeColor: '#f97316',
    starterCode: `use std::collections::HashMap;

fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
    let mut seen = HashMap::new();
    for (i, &num) in nums.iter().enumerate() {
        let need = target - num;
        if let Some(&prev) = seen.get(&need) {
            return vec![prev as i32, i as i32];
        }
        seen.insert(num, i);
    }
    vec![]
}

fn main() {
    println!("{:?}", two_sum(vec![2, 7, 11, 15], 9));
}
`,
  },
  csharp: {
    id: 51,
    name: 'C#',
    short: 'C#',
    monacoId: 'csharp',
    extension: 'cs',
    badgeColor: '#a78bfa',
    starterCode: `using System;
using System.Collections.Generic;

class Program {
    static int[] TwoSum(int[] nums, int target) {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            int need = target - nums[i];
            if (seen.ContainsKey(need)) {
                return new int[] { seen[need], i };
            }
            seen[nums[i]] = i;
        }
        return new int[0];
    }

    static void Main() {
        var res = TwoSum(new int[] { 2, 7, 11, 15 }, 9);
        Console.WriteLine($"[{res[0]}, {res[1]}]");
    }
}
`,
  },
  php: {
    id: 68,
    name: 'PHP',
    short: 'PHP',
    monacoId: 'php',
    extension: 'php',
    badgeColor: '#93c5fd',
    starterCode: `<?php
function twoSum($nums, $target) {
    $seen = [];
    foreach ($nums as $i => $num) {
        $need = $target - $num;
        if (array_key_exists($need, $seen)) {
            return [$seen[$need], $i];
        }
        $seen[$num] = $i;
    }
    return [];
}

$res = twoSum([2, 7, 11, 15], 9);
echo "[" . implode(", ", $res) . "]\\n";
`,
  },
  ruby: {
    id: 72,
    name: 'Ruby',
    short: 'RB',
    monacoId: 'ruby',
    extension: 'rb',
    badgeColor: '#fb7185',
    starterCode: `def two_sum(nums, target)
  seen = {}
  nums.each_with_index do |num, i|
    need = target - num
    return [seen[need], i] if seen.key?(need)
    seen[num] = i
  end
  []
end

puts two_sum([2, 7, 11, 15], 9).inspect
`,
  },
};

export const LANGUAGE_LIST = Object.entries(LANGUAGES).map(([key, value]) => ({
  key,
  ...value,
}));

export const formatRelativeTime = (dateString) => {
  if (!dateString) return 'Just now';
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateString).toLocaleDateString();
};
