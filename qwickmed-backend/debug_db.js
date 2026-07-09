const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);

        const Product = require('./models/Product');

        console.log("Analyzing potential sub-categories...");
        const keywords = ["Tablet", "Capsule", "Cream", "Gel", "Ointment", "Ayurvedic", "Surgical", "Device", "Monitor", "Protein"];

        for (const word of keywords) {
            const count = await Product.countDocuments({ name: { $regex: word, $options: 'i' } });
            console.log(`Keyword "${word}": ${count}`);
        }

        // Check for potential other categories from other fields?
        // Let's sample 5 random products to see their fields
        /*
        const sample = await Product.aggregate([{ $sample: { size: 5 } }]);
        console.log("Random Sample Fields:", sample.map(p => ({
            name: p.name,
            category: p.category, 
            brand: p.brand
        })));
        */

        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

connectDB();
