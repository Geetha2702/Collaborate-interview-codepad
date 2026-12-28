const axios = require('axios');

const getProviderConfig = () => {
  const geminiKey = (process.env.GEMINI_API_KEY || '').trim();
  const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

  if (geminiKey) {
    return {
      configured: true,
      provider: 'gemini',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
      apiKey: geminiKey,
    };
  }
  if (openaiKey) {
    return {
      configured: true,
      provider: 'openai',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      apiKey: openaiKey,
    };
  }
  return { configured: false, provider: null, model: null, apiKey: '' };
};

const callLLM = async (systemPrompt, userPrompt) => {
  const cfg = getProviderConfig();
  if (!cfg.configured) {
    const err = new Error(
      'No AI API key is configured yet. Add GEMINI_API_KEY (free tier at aistudio.google.com) or OPENAI_API_KEY in backend/.env and restart the backend.'
    );
    err.status = 503;
    throw err;
  }

  if (cfg.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent?key=${cfg.apiKey}`;
    const res = await axios.post(
      url,
      {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
          },
        ],
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
      },
      { timeout: 25000 }
    );
    const text =
      res.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return { text: text.trim(), provider: 'Gemini', model: cfg.model };
  }

  // OpenAI Chat Completions
  const res = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: cfg.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 900,
    },
    {
      headers: { Authorization: `Bearer ${cfg.apiKey}`, 'Content-Type': 'application/json' },
      timeout: 25000,
    }
  );
  const text = res.data?.choices?.[0]?.message?.content || '';
  return { text: text.trim(), provider: 'OpenAI', model: cfg.model };
};

module.exports = { getProviderConfig, callLLM };
