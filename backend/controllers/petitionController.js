const asyncHandler = require('express-async-handler');
const Petition = require('../models/Petition');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const { generatePetitionPDF } = require('./pdfController');

// @desc    Get all petitions
// @route   GET /api/petitions
const getPetitions = asyncHandler(async (req, res) => {
  let query = {};
  if (req.user.role === 'user') query.userId = req.user._id;
  else if (req.user.role === 'attorney') query.attorneyId = req.user._id;

  const petitions = await Petition.find(query)
    .populate('userId', 'name email')
    .populate('attorneyId', 'name email')
    .sort('-createdAt');
  res.json(petitions);
});

// @desc    Get single petition
const getPetitionById = asyncHandler(async (req, res) => {
  const petition = await Petition.findById(req.params.id)
    .populate('userId', 'name email')
    .populate('attorneyId', 'name email');

  if (!petition) {
    res.status(404);
    throw new Error('Petition not found');
  }

  res.json(petition);
});

// @desc    Create new petition
const createPetition = asyncHandler(async (req, res) => {
  const { title, type, formData, currentStep } = req.body;
  const petition = await Petition.create({
    userId: req.user._id,
    title,
    type: type || 'H1B',
    formData: formData || {},
    status: 'Draft',
    currentStep: currentStep || 1,
  });

  res.status(201).json(petition);
});

// @desc    Update petition step
// @route   PUT /api/petitions/:id/step
const updatePetitionStep = asyncHandler(async (req, res) => {
  const petition = await Petition.findById(req.params.id);
  if (!petition) { res.status(404); throw new Error('Petition not found'); }

  const { step, formData } = req.body;
  
  // Merge form data
  petition.formData = { ...petition.formData.toObject?.() || petition.formData, ...formData };
  petition.markModified('formData');
  petition.currentStep = step;
  if (step > petition.stepCompleted) petition.stepCompleted = step;
  
  // Update progress
  petition.progress = Math.min(100, Math.floor((petition.stepCompleted / 10) * 100));

  const updated = await petition.save();
  res.json(updated);
});

// @desc    Invite attorney
// @route   POST /api/petitions/:id/invite
const inviteAttorney = asyncHandler(async (req, res) => {
  const { email, name, firm } = req.body;

  // 1. Validation
  if (!email || !name) {
    res.status(400);
    throw new Error('Please provide both attorney name and email');
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  try {
    const petition = await Petition.findById(req.params.id);
    if (!petition) {
      res.status(404);
      throw new Error('Petition not found');
    }

    // 2. Check if attorney exists in system
    const attorney = await User.findOne({ email, role: 'attorney' });
    
    if (attorney) {
      petition.attorneyId = attorney._id;
      petition.status = 'Under Review';
    }

    // 3. Update Petition data
    petition.attorneyEmail = email;
    petition.formData.attorneyInvitation = {
      name,
      email,
      firm,
      invitedAt: new Date(),
      status: 'pending'
    };

    petition.markModified('formData');
    await petition.save();

    // 4. Send Email (Simulated or Real)
    const inviteUrl = `${process.env.CLIENT_URL}/register?role=attorney&email=${email}&petitionId=${petition._id}`;
    
    await sendEmail({
      email,
      subject: `Invitation to review Petition: ${petition.title}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2>Legal Petition Review Invitation</h2>
          <p>Hello ${name},</p>
          <p>You have been invited by <strong>${req.user.name}</strong> to review a ${petition.type} petition on PetitionAI.</p>
          <p>Please click the link below to accept and review the case:</p>
          <a href="${inviteUrl}" style="background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Review Petition</a>
        </div>
      `
    });

    res.status(200).json({ 
      success: true, 
      message: 'Invitation sent successfully',
      data: petition.formData.attorneyInvitation 
    });

  } catch (error) {
    console.error('❌ INVITATION ERROR:', error.message);
    res.status(res.statusCode === 200 ? 500 : res.statusCode);
    throw new Error(error.message || 'Server error during invitation');
  }
});

// @desc    Process Payment
// @route   POST /api/petitions/:id/pay
const processPayment = asyncHandler(async (req, res) => {
  const petition = await Petition.findById(req.params.id);
  if (!petition) { res.status(404); throw new Error('Petition not found'); }

  // Mock payment logic
  petition.paymentStatus = 'Paid';
  petition.status = 'Submitted';
  
  // Generate PDF automatically after payment
  const pdfUrl = await generatePetitionPDF(petition);
  
  const updated = await petition.save();
  res.json({ updated, pdfUrl });
});

// @desc    Add field-level review comment
// @route   POST /api/petitions/:id/comments
const addComment = asyncHandler(async (req, res) => {
  const petition = await Petition.findById(req.params.id);
  if (!petition) { res.status(404); throw new Error('Petition not found'); }

  const { comment, fieldPath } = req.body;
  if (!comment) { res.status(400); throw new Error('Comment text is required'); }

  // Find existing field thread or create new one
  let fieldThread = petition.fieldComments.find(f => f.fieldPath === fieldPath);
  
  if (!fieldThread) {
    petition.fieldComments.push({
      fieldPath: fieldPath || 'general',
      threads: [{
        text: comment,
        author: req.user._id,
        createdAt: new Date()
      }]
    });
  } else {
    fieldThread.threads.push({
      text: comment,
      author: req.user._id,
      createdAt: new Date()
    });
  }

  // Update status if needed
  if (req.user.role === 'attorney' && petition.status === 'Submitted') {
    petition.status = 'Under Review';
  }

  await petition.save();
  
  const updatedPetition = await Petition.findById(req.params.id)
    .populate('fieldComments.threads.author', 'name role')
    .populate('userId', 'name email')
    .populate('attorneyId', 'name email');

  res.json(updatedPetition);
});

module.exports = {
  getPetitions,
  getPetitionById,
  createPetition,
  updatePetitionStep,
  inviteAttorney,
  processPayment,
  addComment
};
