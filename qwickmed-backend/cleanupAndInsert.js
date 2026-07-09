const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const cleanupData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');

        // Delete duplicate or old records to free up space
        // Keep only 50 products
        const totalProducts = await Product.countDocuments({});
        console.log(`Total products before cleanup: ${totalProducts}`);

        if (totalProducts > 100) {
            // Delete oldest products, keep the newest 50
            const toDelete = await Product.find()
                .sort({ createdAt: 1 })
                .limit(totalProducts - 50)
                .select('_id');

            const deleteIds = toDelete.map(p => p._id);
            await Product.deleteMany({ _id: { $in: deleteIds } });
            console.log(`Deleted ${deleteIds.length} old products`);
        }

        const remaining = await Product.countDocuments({});
        console.log(`Total products after cleanup: ${remaining}`);

        // Now insert new products with the required fields
        const testProducts = [
            {
                Product: "Aspirin 500mg",
                MRP: 45.00,
                description: "Pain reliever and fever reducer.",
                sideEffects: "Stomach irritation, allergic reactions, nausea",
                drugInteractions: "May interact with blood thinners and NSAIDs. Do not combine with ibuprofen.",
                indications: "For mild to moderate pain, fever, and inflammation",
                Unit: "Tablet",
                Pack: "10 tablets",
                Company: "Bayer",
                Category: "Analgesics",
                balanceQuantity: 150,
                imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Aspirin"
            },
            {
                Product: "Metformin 500mg",
                MRP: 85.00,
                description: "Medication for type 2 diabetes.",
                sideEffects: "Stomach upset, metallic taste, vitamin B12 deficiency over long term",
                drugInteractions: "May interact with contrast dyes used in imaging. Caution with alcohol.",
                indications: "For type 2 diabetes management and prevention",
                Unit: "Tablet",
                Pack: "30 tablets",
                Company: "Cipla",
                Category: "Diabetes",
                balanceQuantity: 100,
                imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Metformin"
            }
        ];

        await Product.insertMany(testProducts);
        console.log('Test products inserted successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
};

cleanupData();
