const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', adminController.getDashboardStats);

router.get('/awards', adminController.getAdminAwards);

router.post(
  '/awards',
  [
    body('title').trim().notEmpty().withMessage('Award title is required'),
    body('description').trim().notEmpty().withMessage('Award description is required'),
    body('category').trim().notEmpty().withMessage('Award category is required'),
    body('minimumAge')
      .isInt({ min: 0, max: 120 })
      .withMessage('Minimum age must be between 0 and 120'),
    body('maximumAge')
      .isInt({ min: 0, max: 120 })
      .withMessage('Maximum age must be between 0 and 120'),
    body('eligibilityCriteria')
      .trim()
      .notEmpty()
      .withMessage('Eligibility criteria is required'),
  ],
  validateRequest,
  adminController.createAward
);

router.put(
  '/awards/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Description cannot be empty'),
    body('category')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Category cannot be empty'),
    body('minimumAge')
      .optional()
      .isInt({ min: 0, max: 120 })
      .withMessage('Minimum age must be between 0 and 120'),
    body('maximumAge')
      .optional()
      .isInt({ min: 0, max: 120 })
      .withMessage('Maximum age must be between 0 and 120'),
  ],
  validateRequest,
  adminController.updateAward
);

router.patch('/awards/:id/status', adminController.toggleAwardStatus);

router.get('/nominations', adminController.getAdminNominations);

router.patch(
  '/nominations/:id/status',
  [
    body('status')
      .isIn(['Pending', 'Accepted', 'Rejected'])
      .withMessage('Status must be Pending, Accepted, or Rejected'),
  ],
  validateRequest,
  adminController.updateNominationStatus
);

router.get('/users', adminController.getAdminUsers);
router.get('/users/:id', adminController.getAdminUserById);

module.exports = router;
