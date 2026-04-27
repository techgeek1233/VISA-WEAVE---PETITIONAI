const express = require('express');
const router = express.Router();
const {
  getPetitions,
  getPetitionById,
  createPetition,
  updatePetitionStep,
  inviteAttorney,
  processPayment,
  addComment
} = require('../controllers/petitionController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getPetitions);
router.get('/:id', getPetitionById);
router.post('/', createPetition);
router.put('/:id/step', updatePetitionStep);
router.post('/:id/invite', inviteAttorney);
router.post('/:id/pay', processPayment);
router.post('/:id/comments', addComment);

module.exports = router;
