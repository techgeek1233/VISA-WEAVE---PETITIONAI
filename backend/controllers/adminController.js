const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Petition = require('../models/Petition');

// @desc  Get all users (admin)
// @route GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort('-createdAt');
  res.json(users);
});

// @desc  Update user role (admin)
// @route PATCH /api/admin/users/:id/role
const updateUserRole = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  user.role = req.body.role;
  await user.save();
  res.json({ message: 'Role updated', user });
});

// @desc  Deactivate user (admin)
// @route PATCH /api/admin/users/:id/deactivate
const deactivateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
});

// @desc  Get platform-wide stats (admin)
// @route GET /api/admin/stats
const getAdminStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'user' });
  const totalAttorneys = await User.countDocuments({ role: 'attorney' });
  const totalPetitions = await Petition.countDocuments();
  const approved = await Petition.countDocuments({ status: 'Approved' });
  const rejected = await Petition.countDocuments({ status: 'Rejected' });
  const inReview = await Petition.countDocuments({ status: 'In Review' });
  const pending = await Petition.countDocuments({ status: 'Submitted' });

  res.json({ totalUsers, totalAttorneys, totalPetitions, approved, rejected, inReview, pending });
});

// @desc  Get all attorneys
// @route GET /api/admin/attorneys
const getAttorneys = asyncHandler(async (req, res) => {
  const attorneys = await User.find({ role: 'attorney' }).select('-password');
  res.json(attorneys);
});

module.exports = { getAllUsers, updateUserRole, deactivateUser, getAdminStats, getAttorneys };
