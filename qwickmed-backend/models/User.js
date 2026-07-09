// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // For password hashing

const userSchema = new mongoose.Schema({
    mobile: {
        type: String,
        required: true,
        unique: true,
        // Basic pattern validation for 10 digits
        match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit mobile number']
    },
     password: {
        type: String,
        required: true
    },
    otp: {
        type: String,
        required: false // Not required initially, only when OTP is generated
    },
    otpExpires: {
        type: Date,
        required: false
    },
    isVerified: {
        type: Boolean,
        default: false // Users are not verified by default
    },
    createdAt: {
        type: Date,
        default: Date.now // Added default value
    }
});

// Hash password before saving the user
userSchema.pre('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
