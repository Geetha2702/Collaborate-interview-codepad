const { getProviderConfig, callLLM } = require('../services/aiService');
const { analyzeCodeQuality, jaccardSimilarity } = require('../utils/codeAnalyzer');
const { getModels } = require('../config/db');

// GET /api/ai/status
const getAIStatus = (_req, res) => {
  const cfg = getProviderConfig();
  res.status(200).json({
    configured: cfg.configured,
    provider: cfg.provider,
    model: cfg.model,
  });
};

// POST /api/ai/assist
const assist = async (req, res, next) => {
  try {
    const { mode = 'ask', prompt = '', code = '', language = 'javascript', errorOutput = '' } = req.body;

    const systemMap = {
      hint: 'You are a helpful technical interview coach. Give a concise nudge/hint WITHOUT revealing the full solution code.',
      explain_error: 'Explain this coding error in simple beginner-friendly English and suggest how to fix it.',
      follow_up: 'Generate 3 insightful technical interview follow-up questions based on the candidate code and approach.',
      generate_question: 'Generate a clean structured technical interview coding question with Statement, Example, Constraints, and Hint.',
      ask: 'You are a concise, accurate software engineering interview assistant.',
    };

    const systemPrompt = systemMap[mode] || systemMap.ask;
    const userPrompt = [
      prompt ? `Request: ${prompt}` : '',
      language ? `Language: ${language}` : '',
      code ? `Code:\n\`\`\`${language}\n${code.slice(0, 4000)}\n\`\`\`` : '',
      errorOutput ? `Error Output:\n${errorOutput.slice(0, 1500)}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    if (!userPrompt.trim()) {
      return res.status(400).json({ message: 'Please provide a question, code, or error to analyze.' });
    }

    const result = await callLLM(systemPrompt, userPrompt);
    res.status(200).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message, configured: false });
    }
    if (error.response) {
      return res.status(502).json({
        message: error.response.data?.error?.message || 'AI provider returned an error.',
      });
    }
    next(error);
  }
};

// POST /api/ai/analyze — Always returns real deterministic static analysis + optional AI critique
const analyze = async (req, res, next) => {
  try {
    const { code = '', language = 'javascript', includeAI = false } = req.body;
    const staticReport = analyzeCodeQuality(code, language);

    let aiCritique = null;
    let aiNotice = '';
    if (includeAI) {
      const cfg = getProviderConfig();
      if (cfg.configured) {
        try {
          const llm = await callLLM(
            'Review this interview code concisely: correctness risks, readability, complexity estimate, and 2 optimization suggestions. Keep advisory tone.',
            `Language: ${language}\n\`\`\`${language}\n${String(code).slice(0, 4000)}\n\`\`\``
          );
          aiCritique = llm.text;
        } catch (err) {
          aiNotice = err.message;
        }
      } else {
        aiNotice = 'External AI key not set (add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env). Showing deterministic static analysis only.';
      }
    }

    res.status(200).json({ staticReport, aiCritique, aiNotice });
  } catch (error) {
    next(error);
  }
};

// POST /api/ai/similarity — Compares code against other saved rooms using real token-shingle Jaccard similarity
const checkSimilarity = async (req, res, next) => {
  try {
    const { code = '', roomId = '' } = req.body;
    if (!String(code || '').trim()) {
      return res.status(400).json({ message: 'Please provide code to compare.' });
    }

    const { Room } = getModels();
    const rooms = await Room.find({}).sort({ lastActivityAt: -1 });
    const normalizedCurrent = String(roomId || '').trim().toLowerCase();

    const matches = rooms
      .filter((r) => r.roomId !== normalizedCurrent && (r.code || '').trim().length > 20)
      .map((r) => ({
        roomId: r.roomId,
        title: r.title,
        language: r.language,
        similarity: jaccardSimilarity(code, r.code),
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 6);

    const maxSimilarity = matches.length ? matches[0].similarity : 0;
    const riskLevel = maxSimilarity >= 75 ? 'High' : maxSimilarity >= 40 ? 'Moderate' : 'Low';

    res.status(200).json({
      maxSimilarity,
      riskLevel,
      comparedCount: matches.length,
      matches,
      disclaimer: 'Token-shingle Jaccard comparison against saved rooms in this workspace. Starter templates naturally score high.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAIStatus, assist, analyze, checkSimilarity };
