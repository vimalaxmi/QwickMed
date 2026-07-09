const mongoose = require('mongoose');
const functions = require('firebase-functions');

const connectDB = async () => {
    try {
        // Firebase automatically loads .env files into process.env on deployment.
        // We check for variables set via `firebase functions:config:set` first,
        // then fall back to `process.env` which is populated by your .env file.
        // The optional chaining `?.` prevents a crash if `functions.config().mongo` is undefined.
        const mongoUri = functions.config().mongo?.uri || process.env.MONGO_URI;

        if (!mongoUri) {
            console.error('MongoDB URI not found. Ensure MONGO_URI is in your .env file or set via `firebase functions:config:set mongo.uri="..."`');
            throw new Error('MONGO_URI is not configured.');
        }

        const conn = await mongoose.connect(mongoUri);

        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        // Re-throwing the original error provides more context in the deployment logs.
        throw error;
    }
};

module.exports = connectDB;