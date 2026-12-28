import { PROBLEMS } from './problems';

export const QUESTION_CATEGORIES = [
  'All',
  'DSA',
  'Python',
  'Java',
  'C++',
  'JavaScript',
  'DBMS',
  'OOPS',
  'Operating Systems',
  'Computer Networks',
];

export const QUESTION_DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

const CONCEPT_QUESTIONS = [
  {
    id: 'dbms-normalization',
    title: 'Database Normalization (1NF, 2NF, 3NF, BCNF)',
    category: 'DBMS',
    difficulty: 'Medium',
    timeEstimate: '10 min',
    type: 'Concept',
    summary: 'Explain anomalies prevented by each normal form with an example table.',
    notes: `## Database Normalization (DBMS · Medium)

Explain how **1NF, 2NF, 3NF, and BCNF** reduce redundancy and prevent insert/update/delete anomalies.

### Key Points to Cover
- **1NF:** Atomic column values, no repeating groups.
- **2NF:** Remove partial dependency on composite primary keys.
- **3NF:** Remove transitive dependency between non-key attributes.
- **BCNF:** Every determinant must be a candidate key.
`,
  },
  {
    id: 'dbms-acid',
    title: 'ACID Properties & Indexing',
    category: 'DBMS',
    difficulty: 'Easy',
    timeEstimate: '8 min',
    type: 'Concept',
    summary: 'Walk through Atomicity, Consistency, Isolation, Durability and B-Tree indexing.',
    notes: `## ACID Properties & Indexing (DBMS · Easy)

- **Atomicity:** All or nothing transaction execution.
- **Consistency:** Database moves from one valid state to another.
- **Isolation:** Concurrent transactions do not interfere incorrectly.
- **Durability:** Committed changes survive crashes.

### Bonus
Why does a B-Tree index speed up \`SELECT\` queries but slightly slow down \`INSERT/UPDATE\`?
`,
  },
  {
    id: 'oops-pillars',
    title: 'Four Pillars of OOPS with Real-World Examples',
    category: 'OOPS',
    difficulty: 'Easy',
    timeEstimate: '8 min',
    type: 'Concept',
    summary: 'Contrast Encapsulation, Abstraction, Inheritance, and Polymorphism.',
    notes: `## Four Pillars of OOPS (Easy)

1. **Encapsulation:** Bundle data & methods, restrict direct access.
2. **Abstraction:** Expose essentials, hide implementation complexity.
3. **Inheritance:** Reuse and extend base class behavior.
4. **Polymorphism:** Same interface, different behavior (overloading vs overriding).
`,
  },
  {
    id: 'os-deadlock',
    title: 'Deadlock Conditions & Prevention',
    category: 'Operating Systems',
    difficulty: 'Medium',
    timeEstimate: '12 min',
    type: 'Concept',
    summary: 'Explain Coffman conditions and strategies to prevent or recover from deadlocks.',
    notes: `## Deadlock in Operating Systems (Medium)

### Four Necessary Conditions
1. Mutual Exclusion
2. Hold and Wait
3. No Preemption
4. Circular Wait

Discuss how breaking **any one** condition prevents deadlocks (e.g., lock ordering, timeouts, Banker's Algorithm).
`,
  },
  {
    id: 'cn-tcp-udp',
    title: 'TCP vs UDP & HTTP vs WebSocket',
    category: 'Computer Networks',
    difficulty: 'Easy',
    timeEstimate: '10 min',
    type: 'Concept',
    summary: 'Compare reliability, handshakes, and why CodeMate 360 uses WebSockets.',
    notes: `## TCP vs UDP & HTTP vs WebSocket (Computer Networks · Easy)

- **TCP:** Connection-oriented, reliable, ordered delivery (used by HTTP/HTTPS, WebSockets).
- **UDP:** Connectionless, faster, lower overhead (video calls, DNS, gaming).
- **WebSocket:** Full-duplex persistent connection ideal for real-time collaborative editors.
`,
  },
  {
    id: 'dsa-lru-cache',
    title: 'LRU Cache Design',
    category: 'DSA',
    difficulty: 'Hard',
    timeEstimate: '35 min',
    type: 'Coding',
    summary: 'Design an O(1) get/put Least Recently Used cache using a Hash Map + Doubly Linked List.',
    notes: `## LRU Cache (DSA · Hard)

Design a data structure that supports:
- \`get(key)\` — Return value if exists, otherwise \`-1\`, in **O(1)**.
- \`put(key, value)\` — Insert/update key. Evict least recently used item when capacity is exceeded, in **O(1)**.

### Approach
Combine a **Hash Map** (key → node) with a **Doubly Linked List** (most recent at head, least recent at tail).
`,
    language: 'javascript',
    templates: {
      javascript: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const val = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.capacity) {
      const oldest = this.map.keys().next().value;
      this.map.delete(oldest);
    }
  }
}

const cache = new LRUCache(2);
cache.put(1, 10);
cache.put(2, 20);
console.log(cache.get(1)); // 10
cache.put(3, 30);          // evicts 2
console.log(cache.get(2)); // -1
`,
      python: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.capacity:
            self.cache.popitem(last=False)

c = LRUCache(2)
c.put(1, 10)
c.put(2, 20)
print(c.get(1))
c.put(3, 30)
print(c.get(2))
`,
    },
  },
  {
    id: 'py-decorators',
    title: 'Python Decorators & Generators',
    category: 'Python',
    difficulty: 'Medium',
    timeEstimate: '15 min',
    type: 'Coding',
    summary: 'Write a timing decorator and a memory-efficient Fibonacci generator.',
    notes: `## Python Decorators & Generators (Medium)

1. Explain how \`@decorator\` wraps a function using closures.
2. Implement a generator using \`yield\` to produce Fibonacci numbers lazily in O(1) memory.
`,
    language: 'python',
    templates: {
      python: `def fib_generator(limit):
    a, b = 0, 1
    for _ in range(limit):
        yield a
        a, b = b, a + b

print(list(fib_generator(8)))
`,
    },
  },
  {
    id: 'java-collections',
    title: 'HashMap Internals & equals/hashCode Contract',
    category: 'Java',
    difficulty: 'Medium',
    timeEstimate: '15 min',
    type: 'Concept',
    summary: 'Explain bucket hashing, collision handling (linked list → red-black tree), and contract rules.',
    notes: `## Java HashMap Internals (Medium)

- Explain \`hashCode()\` → bucket index → \`equals()\` check on collision.
- In Java 8+, buckets with > 8 nodes convert from linked list to balanced tree (O(log n)).
- If two objects are equal, they **must** return the same \`hashCode()\`.
`,
  },
  {
    id: 'cpp-smart-ptrs',
    title: 'Smart Pointers in Modern C++ (unique_ptr, shared_ptr)',
    category: 'C++',
    difficulty: 'Medium',
    timeEstimate: '12 min',
    type: 'Concept',
    summary: 'Compare RAII ownership, reference counting, and preventing cyclic leaks with weak_ptr.',
    notes: `## Modern C++ Smart Pointers (Medium)

- **\`unique_ptr\`:** Exclusive ownership, zero overhead, movable not copyable.
- **\`shared_ptr\`:** Reference-counted shared ownership.
- **\`weak_ptr\`:** Non-owning observer used to break circular references.
`,
  },
  {
    id: 'js-event-loop',
    title: 'JavaScript Event Loop, Microtasks & Debounce',
    category: 'JavaScript',
    difficulty: 'Medium',
    timeEstimate: '15 min',
    type: 'Coding',
    summary: 'Predict Promise vs setTimeout order and implement a debounce utility.',
    notes: `## JS Event Loop & Debounce (Medium)

Explain why \`Promise.then\` (microtask) runs before \`setTimeout(..., 0)\` (macrotask), then implement \`debounce(fn, delay)\` — just like our editor's auto-save!
`,
    language: 'javascript',
    templates: {
      javascript: `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const logSearch = debounce((q) => console.log('Searching:', q), 200);
logSearch('c');
logSearch('co');
logSearch('code');
`,
    },
  },
];

export const QUESTION_BANK = [
  ...PROBLEMS.map((p) => ({
    ...p,
    type: 'Coding',
    category: 'DSA',
    language: 'javascript',
  })),
  ...CONCEPT_QUESTIONS,
];
