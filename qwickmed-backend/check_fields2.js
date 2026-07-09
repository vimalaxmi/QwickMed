const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        const Product = require('./models/Product');

        // Look for any product that might have side effects
        const sample = await Product.findOne({
            $or: [
                { indications: { $exists: true } },
                { Indications: { $exists: true } },
                { sideEffects: { $exists: true } },
                { SideEffects: { $exists: true } }
            ]
        });

        if (sample) {
            console.log("Found product with explicit indication/side effect fields!");
            console.log(JSON.stringify(sample.toObject(), null, 2));
        } else {
            console.log("No explicit indication/side effect fields found. Let's look at a random product.");
            const random = await Product.aggregate([{ $sample: { size: 1 } }]);
            console.log(JSON.stringify(random[0], null, 2));
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};
connectDB();
