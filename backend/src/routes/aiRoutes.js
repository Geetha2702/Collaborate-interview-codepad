const express = require('express');
const router = express.Router();
const { getAIStatus, assist, analyze, checkSimilarity } = require('../controllers/aiController');
const { optionalProtect, protect } = require('../middleware/authMiddleware');

router.get('/status', getAIStatus);
router.post('/assist', optionalProtect, assist);
router.post('/analyze', optionalProtect, analyze);
router.post('/similarity', protect, checkSimilarity);

module.exports = router;
