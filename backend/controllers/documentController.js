const asyncHandler = require('express-async-handler');
const Document = require('../models/Document');
const path = require('path');

// @desc  Upload document
// @route POST /api/documents/upload
const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error('No file uploaded'); }

  const { petitionId, tags } = req.body;
  const fileUrl = `/uploads/${req.file.filename}`;

  const doc = await Document.create({
    petitionId,
    userId: req.user._id,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    fileUrl,
    mimeType: req.file.mimetype,
    size: req.file.size,
    tags: tags ? tags.split(',').map((t) => t.trim()) : [],
    aiClassification: classifyDocument(req.file.originalname),
  });

  res.status(201).json(doc);
});

// @desc  Get documents for a petition
// @route GET /api/documents/:petitionId
const getDocuments = asyncHandler(async (req, res) => {
  const docs = await Document.find({ petitionId: req.params.petitionId })
    .populate('userId', 'name email')
    .sort('-createdAt');
  res.json(docs);
});

// @desc  Delete a document
// @route DELETE /api/documents/:id
const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) { res.status(404); throw new Error('Document not found'); }
  if (doc.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized');
  }
  await doc.deleteOne();
  res.json({ message: 'Document removed' });
});

// @desc  Update document status (attorney/admin)
// @route PATCH /api/documents/:id/status
const updateDocumentStatus = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) { res.status(404); throw new Error('Document not found'); }
  doc.status = req.body.status;
  const updated = await doc.save();
  res.json(updated);
});

// Simple keyword-based AI classifier
const classifyDocument = (filename) => {
  const name = filename.toLowerCase();
  if (name.includes('passport')) return 'Passport';
  if (name.includes('visa')) return 'Visa Document';
  if (name.includes('birth')) return 'Birth Certificate';
  if (name.includes('marriage')) return 'Marriage Certificate';
  if (name.includes('tax') || name.includes('income')) return 'Financial Document';
  if (name.includes('police') || name.includes('criminal')) return 'Background Check';
  if (name.includes('photo') || name.includes('picture')) return 'Photograph';
  if (name.includes('contract') || name.includes('employment')) return 'Employment Document';
  return 'Supporting Document';
};

module.exports = { uploadDocument, getDocuments, deleteDocument, updateDocumentStatus };
