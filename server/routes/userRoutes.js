const express = require('express');
const router = express.Router();
const { updateProfile, getProviders, getProviderById } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/providers', getProviders);
router.get('/providers/:id', getProviderById);
router.put('/profile', protect, updateProfile);

module.exports = router;
