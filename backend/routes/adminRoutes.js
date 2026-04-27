const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, deactivateUser, getAdminStats, getAttorneys } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/attorneys', getAttorneys);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/deactivate', deactivateUser);

module.exports = router;
