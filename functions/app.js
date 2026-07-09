// functions/app.js
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db'); // Assuming this exports an async function

// Import your route handlers
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

// This variable will hold the cached, initialized Express app.
// Caching the app instance improves performance for "warm" function invocations.
let initializedApp = null;

/**
 * Asynchronously initializes and configures the Express application.
 * This function ensures that critical setup, like the database connection,
 * is complete before the app is used to handle requests.
 * @returns {Promise<express.Express>} A promise that resolves to the initialized Express app.
 */
const initializeApp = async () => {
    // If the app is already initialized, return the cached instance immediately.
    if (initializedApp) {
        console.log("Express app already initialized, returning cached instance.");
        return initializedApp;
    }

    console.log("Initializing Express app for the first time...");

    // 1. Connect to the database and wait for it to be ready.
    // This is a critical step to prevent startup failures.
    await connectDB();
    console.log("MongoDB connection established successfully.");

    // 2. Create the Express app instance.
    const app = express();

    // 3. Apply necessary middleware.
    // Use cors({ origin: true }) to allow requests from your web app's domain.
    app.use(cors({ origin: true }));
    // Parse incoming JSON request bodies.
    app.use(express.json());

    // 4. Define API routes.
    // These paths are relative to the '/api' base path defined in index.js.
    app.use('/users', authRoutes);
    app.use('/products', productRoutes);
    app.use('/orders', orderRoutes);

    // 5. Define a root route for health checks or testing.
    // This will be accessible at the base URL of your 'api' function.
    app.get('/', (req, res) => {
        res.status(200).send('QwickMed API is running and healthy!');
    });

    // 6. Cache the fully initialized app and return it.
    initializedApp = app;
    console.log("Express app initialization complete.");
    return initializedApp;
};

// Export the initialization function to be used in index.js
module.exports = initializeApp;
