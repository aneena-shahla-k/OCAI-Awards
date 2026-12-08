const express = require('express');
const awardController = require('../controllers/awardController');

const router = express.Router();

router.get('/', awardController.getAwards);

module.exports = router;
