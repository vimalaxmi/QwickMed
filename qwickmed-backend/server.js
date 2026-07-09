// server.js
console.log("!!! SERVER.JS LOADED - DEBUG VERSION !!!");
const express = require('express');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors'); // Import cors

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Enable CORS for all origins (for development, restrict in production)
app.use(cors());

// Body parser middleware (to parse JSON requests)
app.use(express.json());

// Serve static images from local directory
// Mapped to /images endpoint
app.use('/images', express.static(path.join(__dirname, '../Images')));

// Define Routes
app.use('/api/users', require('./routes/authRoutes'));
app.use('/api/v2/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
// Add other routes as you create them (e.g., /api/prescriptions)

// Basic route for testing server
app.get('/', (req, res) => {
    res.send('DEBUG API RUNNING');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
