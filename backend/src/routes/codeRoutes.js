const express = require('express');
const router = express.Router();
const { runCode } = require('../controllers/codeController');
const { optionalProtect } = require('../middleware/authMiddleware');
const { LANGUAGES } = require('../utils/languages');

router.get('/languages', (_req, res) => {
  res.status(200).json({ languages: LANGUAGES });
});

router.post('/run', optionalProtect, runCode);

module.exports = router;
