// functions/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const functions = require('firebase-functions');

// Correctly retrieve the secret from Firebase Functions configuration
const jwtSecret = functions.config().jwt?.secret || process.env.JWT_SECRET;

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header (e.g., "Bearer eyJhbGci...)
            token = req.headers.authorization.split(' ')[1];

            if (!jwtSecret) {
                throw new Error('JWT Secret not configured in Firebase Functions.');
            }

            // Verify the token using the secret from functions.config()
            const decoded = jwt.verify(token, jwtSecret);

            // Find the user by the ID from the token payload and attach it to the request object
            // We exclude the password field for security
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            next(); // Proceed to the next middleware or the controller
        } catch (error) {
            console.error('Token verification failed:', error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next(); // User is an admin, proceed
    } else {
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, isAdmin };
