const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const Product = require('./qwickmed-backend/models/Product');

dotenv.config({ path: './qwickmed-backend/.env' });

const sourceFile = path.join(__dirname, 'functions', 'products.json');

const convertImportValue = (value) => {
    if (value && typeof value === 'object') {
        if ('$oid' in value && typeof value.$oid === 'string') {
            return mongoose.Types.ObjectId(value.$oid);
        }
        if ('$date' in value) {
            return new Date(value.$date);
        }
    }
    return value;
};

const normalizeProduct = (product) => {
    if (!product || typeof product !== 'object') return product;

    const normalized = { ...product };

    if (normalized._id && normalized._id.$oid) {
        normalized._id = mongoose.Types.ObjectId(normalized._id.$oid);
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
        console.log('MongoDB Connected...');

        await Product.deleteMany();
        console.log('Existing product data cleared.');

        await Product.insertMany(products);
        console.log(`Imported ${products.length} products from ${sourceFile}`);

        process.exit(0);
    } catch (err) {
        console.error('Import failed:', err.message);
        process.exit(1);
    }
};

importData();
