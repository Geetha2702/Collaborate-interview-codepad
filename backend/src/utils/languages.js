const LANGUAGES = {
  javascript: {
    id: 63,
    name: 'JavaScript',
    version: 'Node.js 12.14.0',
    monacoId: 'javascript',
    extension: 'js',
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
    version: 'Python 3.8.1',
    monacoId: 'python',
    extension: 'py',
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
    version: 'OpenJDK 13.0.1',
    monacoId: 'java',
    extension: 'java',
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
    version: 'GCC 9.2.0',
    monacoId: 'cpp',
    extension: 'cpp',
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
    version: 'GCC 9.2.0',
    monacoId: 'c',
    extension: 'c',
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
    version: 'Rust 1.40.0',
    monacoId: 'rust',
    extension: 'rs',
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
    version: 'Mono 6.6.0',
    monacoId: 'csharp',
    extension: 'cs',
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
    version: 'PHP 7.4.1',
    monacoId: 'php',
    extension: 'php',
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
    version: 'Ruby 2.7.0',
    monacoId: 'ruby',
    extension: 'rb',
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

const VALID_LANGUAGES = Object.keys(LANGUAGES);

module.exports = { LANGUAGES, VALID_LANGUAGES };
