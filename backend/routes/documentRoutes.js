const express = require('express');
const router = express.Router();
const { uploadDocument, getDocuments, deleteDocument, updateDocumentStatus } = require('../controllers/documentController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:petitionId', getDocuments);
router.delete('/:id', deleteDocument);
router.patch('/:id/status', authorize('attorney', 'admin'), updateDocumentStatus);

module.exports = router;
