const axios = require('axios');
const { getModels } = require('../config/db');
const { LANGUAGES, VALID_LANGUAGES } = require('../utils/languages');

const toBase64 = (str) => Buffer.from(str || '', 'utf-8').toString('base64');
const fromBase64 = (b64) => (b64 ? Buffer.from(b64, 'base64').toString('utf-8') : '');

// POST /api/code/run (or /api/run)
const runCode = async (req, res, next) => {
  try {
    const { language, code, stdin = '', roomId, guestName } = req.body;

    // Require either an authenticated user OR an active roomId for guest candidates
    if (!req.user && !roomId) {
      return res.status(401).json({ message: 'Please log in or join an interview room to run code.' });
    }
    const executorName = req.user?.name || (guestName ? String(guestName).trim().slice(0, 40) : 'Candidate');

    if (!language || !VALID_LANGUAGES.includes(language)) {
      return res.status(400).json({
        message: `Unsupported language. Choose one of: ${VALID_LANGUAGES.join(', ')}.`,
      });
    }

    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ message: 'Please write some code before running.' });
    }

    const baseUrl = (process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com').replace(
      /\/+$/,
      ''
    );
    const apiKey = (process.env.JUDGE0_API_KEY || '').trim();
    const apiHost = (process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com').trim();
    const isRapidApi = baseUrl.includes('rapidapi.com');

    if (isRapidApi && (!apiKey || apiKey === 'your_rapidapi_key_here')) {
      return res.status(503).json({
        message:
          'Judge0 API key is not configured yet. Add your free RapidAPI key to JUDGE0_API_KEY in backend/.env and restart the server.',
        setupHint: 'https://rapidapi.com/judge0-official/api/judge0-ce',
      });
    }

    const headers = { 'Content-Type': 'application/json' };
    if (isRapidApi) {
      headers['x-rapidapi-key'] = apiKey;
      headers['x-rapidapi-host'] = apiHost;
    } else if (apiKey) {
      headers['X-Auth-Token'] = apiKey;
    }

    const payload = {
      language_id: LANGUAGES[language].id,
      source_code: toBase64(code),
      stdin: toBase64(stdin),
      // Ensures self-hosted Docker Judge0 runs cleanly under WSL2 cgroup v2
      ...(isRapidApi
        ? {}
        : {
            enable_per_process_and_thread_time_limit: true,
            enable_per_process_and_thread_memory_limit: true,
            cpu_time_limit: 5,
            wall_time_limit: 15,
            memory_limit: 1536000,
          }),
    };

    const response = await axios.post(
      `${baseUrl}/submissions?base64_encoded=true&wait=true`,
      payload,
      { headers, timeout: 20000 }
    );

    const data = response.data || {};
    const result = {
      stdout: fromBase64(data.stdout),
      stderr: fromBase64(data.stderr),
      compileOutput: fromBase64(data.compile_output),
      message: fromBase64(data.message),
      status: data.status?.description || 'Completed',
      statusId: data.status?.id ?? null,
      time: data.time || '',
      memory: data.memory ?? null,
      runBy: executorName,
      runAt: new Date().toISOString(),
    };

    // Save latest output & append to executions log in MongoDB if roomId was provided
    if (roomId) {
      const { Room } = getModels();
      const execEntry = {
        language,
        stdin: String(stdin || '').slice(0, 500),
        stdout: String(result.stdout || '').slice(0, 2000),
        stderr: String(result.stderr || result.compileOutput || '').slice(0, 2000),
        status: result.status,
        time: result.time,
        executedBy: executorName,
        executedAt: new Date(),
      };
      await Room.findOneAndUpdate(
        { roomId: roomId.trim().toLowerCase() },
        {
          $set: { lastOutput: result, lastActivityAt: new Date() },
          $push: { executions: { $each: [execEntry], $slice: -50 } },
        }
      );
    }

    res.status(200).json({ result });
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      if (status === 401 || status === 403) {
        return res.status(502).json({
          message:
            'Judge0 authentication failed. Please verify JUDGE0_API_KEY and your RapidAPI subscription.',
        });
      }
      if (status === 429) {
        return res.status(429).json({
          message: 'Judge0 rate limit reached. Please wait a moment and try running again.',
        });
      }
      return res.status(502).json({
        message: error.response.data?.message || 'Judge0 API returned an error while running code.',
      });
    }
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        message: 'Code execution timed out. Check for infinite loops and try again.',
      });
    }
    next(error);
  }
};

module.exports = { runCode };
