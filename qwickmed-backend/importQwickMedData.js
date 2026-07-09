const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const Product = require('./models/Product');

dotenv.config();

const sourceFile = path.join(__dirname, '../functions/products.json');

const normalizeProduct = (product) => {
    if (!product || typeof product !== 'object') return product;

    const normalized = { ...product };

    if (normalized._id && normalized._id.$oid) {
        normalized._id = new mongoose.Types.ObjectId(normalized._id.$oid);
    }

    if (normalized.createdAt && normalized.createdAt.$date) {
        normalized.createdAt = new Date(normalized.createdAt.$date);
    }

    if (normalized.updatedAt && normalized.updatedAt.$date) {
        normalized.updatedAt = new Date(normalized.updatedAt.$date);
    }

    if (normalized.sideEffects && typeof normalized.sideEffects !== 'string') {
        normalized.sideEffects = JSON.stringify(normalized.sideEffects);
    }

    if (normalized.drugInteractions && typeof normalized.drugInteractions !== 'string') {
        normalized.drugInteractions = JSON.stringify(normalized.drugInteractions);
    }

    // Fix invalid numeric values
    if (normalized.MRP) {
        const mrp = parseFloat(normalized.MRP);
        normalized.MRP = isNaN(mrp) ? null : mrp;
    }
    
    if (normalized.price) {
        const price = parseFloat(normalized.price);
        normalized.price = isNaN(price) ? null : price;
    }

    return normalized;
};

const importData = async () => {
    try {
        const rawData = fs.readFileSync(sourceFile, 'utf8');
        const parsedData = JSON.parse(rawData);

        if (!Array.isArray(parsedData)) {
            throw new Error(`Expected an array in ${sourceFile}`);
        }

        const products = parsedData.map(normalizeProduct);

        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✓ MongoDB Connected...');

        await Product.deleteMany();
        console.log('✓ Existing product data cleared.');

        await Product.insertMany(products);
        console.log(`✓ Imported ${products.length} QwickMed products`);
        console.log('✓ Data import complete!');

        process.exit(0);
    } catch (err) {
        console.error('✗ Import failed:', err.message);
        process.exit(1);
    }
};

importData();
