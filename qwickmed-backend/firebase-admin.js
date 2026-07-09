const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const path = require('path');

// Ensure the path resolves correctly from where the app runs
const serviceAccountPath = path.resolve(__dirname, '../serviceAccountKey.json');

let auth;
try {
    const serviceAccount = require(serviceAccountPath);
    const app = initializeApp({
        credential: cert(serviceAccount)
    });
    auth = getAuth(app);
    console.log('Firebase Admin initialized successfully.');
} catch (error) {
    console.error('Failed to initialize Firebase Admin. Ensure serviceAccountKey.json is in the root directory:', error);
}

module.exports = { auth };
