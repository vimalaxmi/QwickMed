// controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken'); // For generating JWTs
const admin = require('firebase-admin'); // Firebase Admin SDK

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
    admin.initializeApp();
}

// Helper function to generate JWT
const generateToken = (id) => {
    // It's crucial to set JWT_SECRET in your environment variables for security
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1d', // Token expires in 1 day or from env
    });
};

// @desc    Login or Register a user via Firebase Phone Auth
// @route   POST /api/users/auth/phone
// @access  Public
exports.loginOrRegisterWithPhone = async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({ success: false, message: 'Firebase ID token is required.' });
        }

        // Verify the ID token with Firebase Admin SDK
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { phone_number: mobile, uid } = decodedToken;

        if (!mobile) {
            return res.status(400).json({ success: false, message: 'Token did not contain a phone number.' });
        }

        // Check if the user already exists in your database
        let user = await User.findOne({ mobile: mobile });

        let message = 'Login successful!';

        if (!user) {
            // If user does not exist, create a new one
            user = new User({
                mobile,
                firebaseUID: uid,
                isVerified: true // Verified by Firebase
            });
            await user.save();
            message = 'Registration successful!';
        }

        // Generate your application's own JWT for session management
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message,
            token,
            user: { id: user._id, mobile: user.mobile, isVerified: user.isVerified }
        });

    } catch (error) {
        console.error('Phone Auth Error:', error);
        if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
            return res.status(401).json({ success: false, message: 'Invalid or expired Firebase token.' });
        }
        res.status(500).json({ success: false, message: 'Server error during authentication.' });
    }
};

// The previous registerUser and loginUser functions are now replaced by loginOrRegisterWithPhone.
// You can remove them from your routes configuration.
