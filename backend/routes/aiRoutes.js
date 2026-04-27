const express = require('express');
const router = express.Router();
const { chat, suggestFields } = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);
router.post('/chat', chat);
router.post('/suggest-fields', suggestFields);

module.exports = router;
