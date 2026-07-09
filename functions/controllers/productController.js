// controllers/productController.js (for MongoDB - No Featured Products)
console.log('--- Loading productController.js ---');
const Product = require('../models/Product'); // Import Mongoose Product model

// @desc    Get all products from MongoDB with search, filter, pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    console.log('*** getProducts function called! (MongoDB) ***');
    console.log('Received query parameters:', req.query);

    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20; // Default limit to 20 products per page
        const skip = (page - 1) * limit;

        const searchQuery = req.query.search;
        const categoryFilter = req.query.category;
        // Removed fetchFeatured logic, as featured products are no longer handled here.

        const queryParts = [];

        // Filter to ensure only products with a defined Unit name are shown.
        queryParts.push({ Unit: { $exists: true, $ne: null, $ne: "" } });
        // 1. Apply Search Query (if present)
        if (searchQuery) {
            const searchRegex = new RegExp(searchQuery, 'i'); // Case-insensitive regex
            queryParts.push({
                $or: [
                    { Product: searchRegex },    // Use 'Product' from new schema
                    { description: searchRegex }, // Keep description if it's still a field
                    { Unit: searchRegex },       // Use 'Unit' from new schema
                    { Company: searchRegex },    // Use 'Company' from new schema
                    { Category: searchRegex },   // Use 'Category' from new schema
                    // Removed old schema fields like productName, unit, company, category, therapyArea
                ]
            });
        }

        // 2. Apply Category/Therapy Area Filter (if present)
        if (categoryFilter) {
            const categoryRegex = new RegExp(categoryFilter, 'i');
            queryParts.push({
                Category: categoryRegex // Use 'Category' from new schema
                // Removed old schema fields like category, therapyArea
            });
        }

        // Combine all parts. If there's more than one, wrap in $and.
        const findConditions = queryParts.length > 1 ? { $and: queryParts } : (queryParts[0] || {});

        console.log('MongoDB find query being executed:', JSON.stringify(findConditions, null, 2));

        // Count total products matching the query (without pagination)
        const totalProducts = await Product.countDocuments(findConditions);

        // Fetch products with pagination and sorting
        const products = await Product.find(findConditions)
            .skip(skip)
            .limit(limit)
            .sort({ MRP: -1, Product: 1 }); // Sort by MRP (descending, so non-null comes first), then by Product name

        const totalPages = Math.ceil(totalProducts / limit);

        console.log(`Found ${totalProducts} products matching query. Returning page ${page} of ${totalPages}.`);

        res.json({
            products,
            currentPage: page,
            totalPages,
            totalProducts,
        });

    } catch (error) {
        console.error('Error fetching products from MongoDB:', error);
        res.status(500).json({ message: 'Server error fetching products.' });
    }
};
