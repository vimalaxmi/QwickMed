const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { onRequest } = require("firebase-functions/v2/https");
const { onCall } = require("firebase-functions/v2/https");
const initializeApp = require("./app");

// Initialize the Firebase Admin SDK.
// This is a global setup that happens when a new function instance starts.
admin.initializeApp();

// =================================================================
// CRITICAL PERFORMANCE OPTIMIZATION
// Initialize the Express app once per function instance using a promise.
// This avoids re-running all initialization logic (like the DB connection)
// on every single request, which is very inefficient and can cause timeouts.
// =================================================================
const appPromise = initializeApp();

/**
 * Exposes the Express app as a single 2nd Gen HTTP function.
 * This is the main API endpoint for your frontend to call.
 */
exports.api = onRequest({ timeoutSeconds: 60 }, async (req, res) => {
    // Reuse the initialized app for every request.
    const app = await appPromise;
    app(req, res);
});

/**
 * Note: This function was present in a previous error log.
 * If you are not using it, you can safely remove it.
 */
exports.uploadPrescription = onCall((data, context) => {
    console.log("uploadPrescription called with data:", data);
    return { success: true, message: "Callable function received call." };
});
