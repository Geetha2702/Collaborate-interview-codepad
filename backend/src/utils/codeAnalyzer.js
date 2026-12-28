// Deterministic static code quality analyzer & token-based Jaccard similarity detector
// Works immediately with zero external API keys. Note: complexity estimates are heuristics.

const stripComments = (code = '') =>
  String(code)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/#.*$/gm, '');

const estimateComplexity = (cleanCode) => {
  const lines = cleanCode.split('\n');
  let currentDepth = 0;
  let maxLoopDepth = 0;

  for (const line of lines) {
    const isLoop = /\b(for|while|foreach)\b/.test(line);
    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;
    if (isLoop) {
      currentDepth += 1;
      if (currentDepth > maxLoopDepth) maxLoopDepth = currentDepth;
    } else if (closes > opens && currentDepth > 0) {
      currentDepth = Math.max(0, currentDepth - (closes - opens));
    }
  }

  // Also check Python-style indentation nesting when no braces exist
  if (!cleanCode.includes('{')) {
    const loopIndents = [];
    for (const line of lines) {
      if (!line.trim()) continue;
      const indent = line.match(/^\s*/)[0].length;
      while (loopIndents.length && indent <= loopIndents[loopIndents.length - 1]) {
        loopIndents.pop();
      }
      if (/^\s*(for|while)\b/.test(line)) {
        loopIndents.push(indent);
        if (loopIndents.length > maxLoopDepth) maxLoopDepth = loopIndents.length;
      }
    }
  }

  const usesSort = /\b(sort|sorted|Arrays\.sort|std::sort)\b/.test(cleanCode);
  const usesHash = /\b(Map|Set|dict|unordered_map|HashMap|HashSet|Dictionary)\b/.test(cleanCode);

  let estimatedTime = 'O(1)';
  if (maxLoopDepth >= 3) estimatedTime = 'O(n³) (estimated)';
  else if (maxLoopDepth === 2) estimatedTime = 'O(n²) (estimated)';
  else if (usesSort) estimatedTime = 'O(n log n) (estimated)';
  else if (maxLoopDepth === 1) estimatedTime = 'O(n) (estimated)';

  const estimatedSpace = usesHash ? 'O(n) (hash structure detected)' : 'O(1)–O(n) (estimated)';
  return { maxLoopDepth, usesSort, usesHash, estimatedTime, estimatedSpace };
};

const analyzeCodeQuality = (code = '', language = 'javascript') => {
  const raw = String(code || '');
  const lines = raw.split('\n');
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0);
  const commentLines = lines.filter((l) => /^\s*(\/\/|\/\*|\*|#)/.test(l));
  const longLines = lines.filter((l) => l.length > 100);
  const clean = stripComments(raw);
  const complexity = estimateComplexity(clean);

  const fnMatches = clean.match(/\b(function|def|fn|func|public\s+\w+\s+\w+\s*\(|static\s+\w+)\b/g) || [];
  const hasDebugLogs = /\b(console\.log|print\(|System\.out\.print|cout\s*<<|printf\()\b/.test(clean);
  const hasEmptyCatch = /catch\s*\([^)]*\)\s*\{\s*\}/.test(clean);

  let score = 80;
  const suggestions = [];
  const strengths = [];

  if (nonEmptyLines.length === 0) {
    return {
      score: 0,
      language,
      metrics: { lines: 0, nonEmptyLines: 0, commentLines: 0, longLines: 0, functions: 0 },
      complexity: { estimatedTime: '—', estimatedSpace: '—', maxLoopDepth: 0 },
      strengths: [],
      suggestions: ['Write some code before running analysis.'],
      disclaimer: 'Heuristic static estimate only — not a guaranteed correctness proof.',
    };
  }

  if (commentLines.length > 0) {
    score += 6;
    strengths.push('Includes inline comments explaining intent.');
  } else {
    suggestions.push('Add brief comments describing edge cases or approach.');
  }

  if (longLines.length === 0) {
    score += 5;
    strengths.push('Clean line lengths (all ≤ 100 characters).');
  } else {
    score -= Math.min(10, longLines.length * 2);
    suggestions.push(`${longLines.length} line(s) exceed 100 characters — consider wrapping for readability.`);
  }

  if (complexity.maxLoopDepth >= 2) {
    score -= 10;
    suggestions.push('Nested loops detected — check if a hash map, set, or two-pointer approach can reduce time complexity.');
  } else if (complexity.usesHash) {
    score += 8;
    strengths.push('Uses hash-based lookup structure for fast O(1) average access.');
  }

  if (fnMatches.length >= 1) {
    score += 4;
    strengths.push('Organizes logic into reusable function(s).');
  } else if (nonEmptyLines.length > 20) {
    score -= 6;
    suggestions.push('Consider extracting logic into well-named helper functions.');
  }

  if (hasEmptyCatch) {
    score -= 12;
    suggestions.push('Empty catch block detected — avoid silently swallowing errors.');
  }

  if (hasDebugLogs && nonEmptyLines.length > 25) {
    suggestions.push('Remember to remove temporary debug print statements in production code.');
  }

  score = Math.min(100, Math.max(10, Math.round(score)));

  return {
    score,
    language,
    metrics: {
      lines: lines.length,
      nonEmptyLines: nonEmptyLines.length,
      commentLines: commentLines.length,
      longLines: longLines.length,
      functions: fnMatches.length,
    },
    complexity,
    strengths,
    suggestions,
    disclaimer: 'Heuristic static estimate only — advisory feedback, not guaranteed correctness.',
  };
};

// Tokenize code into 3-token shingles for Jaccard similarity detection
const makeShingles = (code = '', k = 3) => {
  const tokens = stripComments(code)
    .toLowerCase()
    .match(/[a-z_][a-z0-9_]*|[0-9]+|[{}()\[\];,.+\-*/=<>!]+/g) || [];
  const shingles = new Set();
  if (tokens.length < k) {
    tokens.forEach((t) => shingles.add(t));
    return shingles;
  }
  for (let i = 0; i <= tokens.length - k; i += 1) {
    shingles.add(tokens.slice(i, i + k).join(' '));
  }
  return shingles;
};

const jaccardSimilarity = (codeA, codeB) => {
  const a = makeShingles(codeA);
  const b = makeShingles(codeB);
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : Math.round((intersection / union) * 100);
};

module.exports = { analyzeCodeQuality, jaccardSimilarity };
