// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const functions = require('firebase-functions');
const jwtSecret = functions.config().jwt.secret;

// Use jwtSecret for signing/verifying JWTs

router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);

module.exports = router;
