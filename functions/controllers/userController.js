// functions/controllers/userController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const functions = require('firebase-functions');

// Generate JWT
const generateToken = (id, isAdmin) => {
    const jwtSecret = functions.config().jwt.secret; // This was already correct, but ensuring it's clear
    return jwt.sign({ id, isAdmin }, jwtSecret, {
        expiresIn: '30d',
    });
};

// @desc    Authenticate user & get token
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
    const { mobile, password } = req.body;

    try {
        // 1. Check if user exists by mobile number
        const user = await User.findOne({ mobile });

        if (!user) {
            // User not found
            return res.status(401).json({ message: 'Invalid mobile number or password.' });
        }

        // 2. Check if password matches
        if (!user.password) {
            console.error(`User ${user._id} has no password set in DB.`);
            return res.status(500).json({ message: 'Server error: User password data missing.' });
        }
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            // Passwords do not match
            return res.status(401).json({ message: 'Invalid mobile number or password.' });
        }

        // 3. If credentials are valid, send user data
        res.status(200).json({
            message: 'Login successful!',
            user: {
                _id: user._id,
                name: user.name,
                mobile: user.mobile,
                isAdmin: user.isAdmin || false, // Ensure isAdmin is always sent
            },
            token: generateToken(user._id, user.isAdmin),
        });

    } catch (error) {
        console.error('Server error during login:', error);
        // For any unexpected server errors, return a generic 500
        res.status(500).json({ message: 'Server error during login. Please try again later.' });
    }
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, mobile, password } = req.body;

    try {
        const userExists = await User.findOne({ mobile });

        if (userExists) {
            return res.status(400).json({ message: 'User with this mobile number already exists.' });
        }

        const user = await User.create({
            name,
            mobile,
            password, // Password will be hashed by the pre-save hook in the User model
        });

        if (user) {
            res.status(201).json({
                message: 'Registration successful!',
                user: {
                    _id: user._id,
                    name: user.name,
                    mobile: user.mobile,
                    isAdmin: user.isAdmin,
                },
                token: generateToken(user._id, user.isAdmin),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data.' });
        }
    } catch (error) {
        console.error('Server error during registration:', error);
        res.status(500).json({ message: 'Server error during registration. Please try again later.' });
    }
};


module.exports = { loginUser, registerUser };
