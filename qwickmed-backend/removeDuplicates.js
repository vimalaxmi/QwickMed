require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

async function removeDuplicates() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        console.log('Fetching all products...');
        const products = await Product.find({});
        console.log(`Found ${products.length} products.`);

        const seen = new Set();
        const duplicateIds = [];

        for (const product of products) {
            const name = (product.Product || product.productName || product.name || product.product_name || '')
                .toString()
                .trim()
                .toLowerCase();

            if (!name) continue;

            if (seen.has(name)) {
                duplicateIds.push(product._id);
            } else {
                seen.add(name);
            }
        }

        console.log(`Found ${duplicateIds.length} duplicate products.`);

        if (duplicateIds.length > 0) {
            console.log('Deleting duplicates...');
            const result = await Product.deleteMany({ _id: { $in: duplicateIds } });
            console.log(`Deleted ${result.deletedCount} duplicate products.`);
        } else {
            console.log('No duplicates found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    }
}

removeDuplicates();
