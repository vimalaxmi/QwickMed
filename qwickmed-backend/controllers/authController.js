// controllers/authController.js
const User = require('../models/User');
const twilio = require('twilio');
const parsePhoneNumber = require('libphonenumber-js'); // For robust phone number parsing
const jwt = require('jsonwebtoken'); // For generating JWTs
const firebaseAdmin = require('../firebase-admin'); // Firebase Admin SDK

// Initialize Twilio client
// Ensure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID, JWT_SECRET are in your .env file
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioVerifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;
const jwtSecret = process.env.JWT_SECRET;

let client;
const requiredEnvVars = {
    TWILIO_ACCOUNT_SID: accountSid,
    TWILIO_AUTH_TOKEN: authToken,
    TWILIO_VERIFY_SERVICE_SID: twilioVerifyServiceSid,
    JWT_SECRET: jwtSecret // JWT_SECRET is also crucial for this controller
};

const missingVars = Object.entries(requiredEnvVars)
    .filter(([_, value]) => !value)
    .map(([key, _]) => key);

if (missingVars.length === 0) {
    client = new twilio(accountSid, authToken);
    console.log('Twilio client initialized successfully.'); // Added log for confirmation
} else {
    console.warn(`Required environment variable(s) are missing or incomplete: ${missingVars.join(', ')}. OTP/Auth functionality may be impaired.`);
}

// Helper function to generate OTP (for storing in your DB, Twilio Verify also generates one)
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

// Helper function to send OTP via Twilio Verify
const sendOtpSmsViaVerify = async (mobile) => {
    if (!client) {
        console.error('Twilio client not initialized. Cannot send OTP.');
        throw new Error('OTP service is currently unavailable.');
    }
    try {
        let phoneNumber;
        try {
            // Attempt to parse the number. Default to 'IN' if no country code is obvious.
            phoneNumber = parsePhoneNumber(mobile, 'IN');
        } catch (error) {
            console.error('Invalid phone number format during parsing:', mobile, error.message);
            throw new Error('Invalid mobile number format.');
        }

        if (!phoneNumber || !phoneNumber.isValid()) {
            console.error('Invalid or unparseable phone number:', mobile);
            throw new Error('Invalid mobile number provided.');
        }

        const formattedMobile = phoneNumber.number; // Get E.164 formatted number

        // --- BEGIN DEBUG LOGGING ---
        console.log('[DEBUG] Attempting to send OTP via Twilio Verify with parameters:');
        console.log(`[DEBUG]   To (formattedMobile): ${formattedMobile}`);
        console.log(`[DEBUG]   Twilio Verify Service SID: ${twilioVerifyServiceSid}`);
        // Note: Do NOT log authToken in production for security reasons. Account SID is generally less sensitive.
        console.log(`[DEBUG]   Twilio Account SID being used by client: ${accountSid}`);
        // --- END DEBUG LOGGING ---
        const verification = await client.verify.v2.services(twilioVerifyServiceSid)
            .verifications
            .create({ to: formattedMobile, channel: 'sms' });

        console.log(`Twilio Verification sent to ${formattedMobile}. SID: ${verification.sid}, Status: ${verification.status}`);
    } catch (error) {
        // Enhanced error logging for Twilio API errors
        // Log first, then decide what to throw.
        if (error.status && error.code) { // Standard Twilio error
            console.error(`Twilio API Error (Status: ${error.status}, Code: ${error.code}): ${error.message}`, error.moreInfo ? `More Info: ${JSON.stringify(error.moreInfo)}` : '', error.stack); // Added error.code
        } else {
            console.error('Twilio Verify API error (Non-standard Twilio error format or other error):', error.message, error.stack);
        }

        // Re-throw with a more specific user-facing message based on the error.
        if (error.status === 400 && error.message && error.message.includes("Invalid parameter `To`")) {
            throw new Error('Invalid mobile number format for Twilio. Please ensure it includes a country code or is valid for the region.');
        }
        // Specific error handling for authentication errors
        if (error.status === 401 || error.code === 20003) { // 20003 is common Twilio auth error code
            throw new Error('Twilio authentication failed. Check your Account SID and Auth Token.');
        }
        // Specific error handling for unverified numbers on trial accounts
        if (error.code === 21608) { // Twilio error code for unverified 'To' number on trial account
            throw new Error('The recipient phone number is not verified for this Twilio trial account. Please verify it in the Twilio console.');
        }
        // Add more specific handlers for other common Twilio errors if desired, e.g.:
        // if (error.status === 429) { // Too Many Requests
        //     throw new Error('Too many OTP requests. Please try again in a few moments.');
        // }

        // For any other errors (including other Twilio errors not specifically handled above), throw the generic message.
        // This is the fallback that results in the "Failed to send OTP via Twilio Verify. Please try again later." message.
        throw new Error('Failed to send OTP via Twilio Verify. Please try again later.');
    }
};

// @desc    Register a new user (initiates OTP verification)
// @route   POST /api/users/register
// @access  Public
exports.registerUser = async (req, res) => {
    try {
        const { mobile, password } = req.body;

        if (!mobile || !password) {
            return res.status(400).json({ success: false, message: 'Mobile number and password are required.' });
        }

        let user = await User.findOne({ mobile });
        const otpForDb = generateOtp(); // OTP for your database (optional if fully relying on Twilio Verify for check)
        const otpExpiresInDb = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRES_IN_MINUTES) || 10) * 60 * 1000);

        if (user) {
            if (user.isVerified) {
                return res.status(400).json({ success: false, message: 'Mobile number already registered and verified.' });
            }
            user.password = password; // Update password if user exists but not verified
            user.otp = otpForDb; // Store/update our generated OTP
            user.otpExpires = otpExpiresInDb;
            user.isVerified = false; // Ensure isVerified is false for re-verification
        } else {
            user = new User({
                mobile,
                password,
                otp: otpForDb, // Store our generated OTP
                otpExpires: otpExpiresInDb,
                isVerified: false
            });
        }

        await user.save();
        await sendOtpSmsViaVerify(mobile); // Use Twilio Verify to send the actual OTP to user

        res.status(200).json({
            success: true,
            message: 'OTP sent to your mobile number. Please verify to complete registration.',
            mobile: user.mobile // Send mobile back for client to use in verify OTP step
        });

    } catch (error) {
        console.error('Registration error:', error.message, error.stack);
        let statusCode = 500;
        let clientMessage = 'Server error during registration.';

        if (error.name === 'ValidationError') { // Mongoose validation error
            statusCode = 400;
            clientMessage = error.message;
        } else if (error.message) {
            // Errors from sendOtpSmsViaVerify or other custom errors
            if (error.message.includes('Invalid mobile number')) {
                statusCode = 400;
                clientMessage = error.message;
            } else if (error.message.includes('Twilio authentication failed') ||
                error.message.includes('OTP service is currently unavailable') ||
                error.message.includes('Failed to send OTP')) {
                // These are likely server-side or service issues
                statusCode = 503; // Service Unavailable is more appropriate for OTP service issues
                clientMessage = error.message; // Pass the specific error message
            } else {
                // For other errors thrown with a message, use that message.
                // Avoids showing generic "Server error" if a more specific one was thrown.
                clientMessage = error.message;
            }
        }
        res.status(statusCode).json({ success: false, message: clientMessage });
    }
};

// @desc    Login user (initiates OTP verification)
// @route   POST /api/users/login
// @access  Public
exports.loginUser = async (req, res) => {
    try {
        const { mobile, password } = req.body;

        if (!mobile || !password) {
            return res.status(400).json({ success: false, message: 'Mobile number and password are required.' });
        }

        const user = await User.findOne({ mobile }).select('+password');

        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid mobile number or password.' });
        }

        if (!user.isVerified) {
            return res.status(403).json({ success: false, message: 'Account not verified. Please complete OTP verification from registration.' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid mobile number or password.' });
        }

        // For login, we don't strictly need to store an OTP in DB if Twilio Verify handles the check.
        // However, sending an OTP for login is a good 2FA measure.
        await sendOtpSmsViaVerify(mobile); // Use Twilio Verify to send OTP for login

        res.status(200).json({
            success: true,
            message: 'OTP sent to your mobile number. Please verify to login.',
            mobile: user.mobile // Send mobile back for client to use in verify OTP step
        });

    } catch (error) {
        console.error('Login error:', error.message, error.stack);
        let statusCode = 500;
        let clientMessage = 'Server error during login.';

        if (error.message) {
            // Check for specific error messages from sendOtpSmsViaVerify
            if (error.message.includes('Invalid mobile number')) {
                // This case might be less common here if user is already fetched, but good for sendOtpSmsViaVerify robustness
                statusCode = 400;
                clientMessage = error.message;
            } else if (error.message.includes('Twilio authentication failed') ||
                error.message.includes('OTP service is currently unavailable') ||
                error.message.includes('Failed to send OTP')) {
                statusCode = 503; // Service Unavailable
                clientMessage = error.message; // Pass the specific error message
            } else {
                // For other errors thrown with a message, use that message.
                clientMessage = error.message;
            }
        }
        res.status(statusCode).json({ success: false, message: clientMessage });
    }
};

// @desc    Verify OTP and complete registration/login
// @route   POST /api/users/verify-otp
// @access  Public
exports.verifyOtp = async (req, res) => {
    try {
        const { mobile, otpCode, action } = req.body; // action can be 'register' or 'login'

        if (!jwtSecret) {
            console.error("JWT_SECRET is not defined. Cannot issue tokens.");
            return res.status(500).json({ success: false, message: 'Authentication configuration error.' });
        }

        if (!mobile || !otpCode || !action) {
            return res.status(400).json({ success: false, message: 'Mobile, OTP code, and action (register/login) are required.' });
        }
        if (action !== 'register' && action !== 'login') {
            return res.status(400).json({ success: false, message: "Invalid action specified. Must be 'register' or 'login'." });
        }

        const user = await User.findOne({ mobile });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found. Please register first.' });
        }

        // For login action, ensure user is already verified (initial registration verification)
        // This is a double check, as loginUser should have already sent OTP only if user.isVerified is true.
        // However, if someone calls verify-otp with action=login for an unverified user, this handles it.
        if (action === 'login' && !user.isVerified) {
            return res.status(403).json({ success: false, message: 'Account not verified. Please complete OTP verification from registration first.' });
        }


        let formattedMobile;
        try {
            const phoneNumber = parsePhoneNumber(mobile, 'IN');
            if (!phoneNumber || !phoneNumber.isValid()) {
                throw new Error('Invalid phone number for verification check.');
            }
            formattedMobile = phoneNumber.number;
        } catch (parseError) {
            console.error("Error parsing phone number for verification check:", parseError);
            return res.status(400).json({ success: false, message: 'Invalid mobile number format.' });
        }

        let verificationCheck;
        // Check if Twilio client is initialized before attempting to use it
        if (!client) {
            console.error('Twilio client not initialized. Cannot verify OTP.');
            return res.status(503).json({ success: false, message: 'OTP service is currently unavailable. Cannot verify OTP.' });
        }

        try {
            verificationCheck = await client.verify.v2.services(twilioVerifyServiceSid)
                .verificationChecks
                .create({ to: formattedMobile, code: otpCode });
        } catch (twilioError) {
            console.error('Twilio verification check API error:', twilioError.message, twilioError.stack); // Log stack for better debugging
            // Specific error handling for authentication errors
            if (twilioError.status === 401 || twilioError.code === 20003) { // Twilio auth error
                return res.status(500).json({ success: false, message: 'Twilio authentication failed during verification check. Check your Account SID and Auth Token.' });
            }
            // Handle "VerificationCheck resource not found" - typically means OTP expired or too many attempts for that session
            if (twilioError.status === 404 && twilioError.message && twilioError.message.includes("Resource not found")) {
                return res.status(400).json({ success: false, message: 'OTP verification attempt not found or expired. Please try sending OTP again.' });
            }
            // Handle invalid code specifically if Twilio provides a distinct error for it (e.g., wrong format, or just wrong value)
            // Twilio often returns 20404 (Max check attempts reached) or 60202 (Invalid parameter: Code) for incorrect codes.
            // A general 400 might also occur for "Invalid parameter `Code`"
            if (twilioError.code === 60202 || (twilioError.status === 400 && twilioError.message && twilioError.message.includes("Invalid parameter `Code`"))) {
                return res.status(400).json({ success: false, message: 'Invalid OTP code.' });
            }
            // Fallback for other Twilio API errors during verification check
            return res.status(400).json({ success: false, message: 'Invalid OTP or OTP may have expired. Please try again.' });
        }

        if (verificationCheck.status === 'approved') {
            // OTP is correct
            if (action === 'register' && !user.isVerified) {
                user.isVerified = true;
            }

            // Clear OTP fields from DB as Twilio has verified it.
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();

            // Generate JWT
            const payload = { userId: user._id, mobile: user.mobile };
            const token = jwt.sign(payload, jwtSecret, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }); // Token expires in 1 day or from env

            res.json({
                success: true,
                message: action === 'register' ? 'Registration successful! You can now login.' : 'Login successful!',
                token,
                user: { id: user._id, mobile: user.mobile, isVerified: user.isVerified } // Return some user info
            });

        } else {
            // OTP is incorrect or another issue occurred (e.g., 'pending' if not yet checked, or 'canceled')
            // Twilio API errors should catch most hard failures, this handles cases where status is not 'approved'.
            console.log('Twilio verification check status not approved:', verificationCheck.status);
            return res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
        }

    } catch (error) {
        // Catch-all for unexpected errors not handled above (e.g., database errors during user.save())
        console.error('Verify OTP error (controller level):', error.message, error.stack);
        res.status(500).json({ success: false, message: 'Server error during OTP verification.' });
    }
};

// @desc    Login via Firebase Phone Auth
// @route   POST /api/users/firebase-login
// @access  Public
exports.firebaseLogin = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(400).json({ success: false, message: 'Firebase ID token is required.' });
        }

        // Verify the token
        const decodedToken = await firebaseAdmin.auth.verifyIdToken(idToken);
        const mobile = decodedToken.phone_number;

        if (!mobile) {
            return res.status(400).json({ success: false, message: 'No phone number found in Firebase token.' });
        }

        // Find or create user based on mobile
        let user = await User.findOne({ mobile });

        if (!user) {
            // Create new user if they don't exist
            user = new User({
                mobile,
                isVerified: true // Automatically verified since Firebase verified them
            });
            await user.save();
        } else {
            // Ensure existing user is verified
            if (!user.isVerified) {
                user.isVerified = true;
                await user.save();
            }
        }

        // Generate our custom JWT
        const payload = { userId: user._id, mobile: user.mobile };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: { _id: user._id, mobile: user.mobile, isVerified: user.isVerified, isAdmin: user.isAdmin }
        });

    } catch (error) {
        console.error('Firebase Login error:', error.message);
        res.status(401).json({ success: false, message: 'Invalid Firebase ID Token.' });
    }
};
