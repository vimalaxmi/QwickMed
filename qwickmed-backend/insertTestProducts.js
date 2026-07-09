const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const insertTestProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');

        // Insert a few test products with the new fields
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

insertTestProducts();
