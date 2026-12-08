const express = require('express');
const { body } = require('express-validator');
const nominationController = require('../controllers/nominationController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('nominationType')
      .isIn(['Self', 'Someone Else'])
      .withMessage('Nomination type must be Self or Someone Else'),
    body('nomineeName')
      .trim()
      .notEmpty()
      .withMessage('Nominee full name is required')
      .isLength({ min: 2, max: 120 })
      .withMessage('Nominee name must be between 2 and 120 characters'),
    body('nomineeEmail')
      .trim()
      .notEmpty()
      .withMessage('Nominee email address is required')
      .isEmail()
      .withMessage('Please provide a valid nominee email address'),
    body('nomineeMobile')
      .trim()
      .notEmpty()
      .withMessage('Nominee mobile number is required')
      .isLength({ min: 7, max: 20 })
      .withMessage('Please provide a valid mobile number'),
    body('awardId')
      .notEmpty()
      .withMessage('Award category is required')
      .isMongoId()
      .withMessage('Invalid award ID'),
    body('age')
      .notEmpty()
      .withMessage('Nominee age is required')
      .isInt({ min: 1, max: 120 })
      .withMessage('Age must be a valid number between 1 and 120'),
    body('socialMediaUrl')
      .optional({ checkFalsy: true })
      .isURL({ require_protocol: false })
      .withMessage('Please provide a valid social media URL'),
    body('biography')
      .trim()
      .notEmpty()
      .withMessage('Short introduction / biography is required')
      .isLength({ min: 20, max: 2000 })
      .withMessage('Biography must be between 20 and 2000 characters'),
  ],
  validateRequest,
  nominationController.createNomination
);

router.get('/me', nominationController.getMyNominations);

module.exports = router;
