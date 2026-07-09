const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config({ path: './.env' });

const sourceFile = path.join(__dirname, '..', 'data', 'P9626.html');

const importData = async () => {
    try {
        console.log('Reading HTML file...');
        const htmlData = fs.readFileSync(sourceFile, 'utf8');

        console.log('Parsing data...');
        const regex = /<tr><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><td[^>]*>(.*?)<\/td><\/tr>/gi;
        
        const products = [];
        let match;

        while ((match = regex.exec(htmlData)) !== null) {
            const product = match[1].replace(/&nbsp;/g, '').trim();
            const unit = match[2].replace(/&nbsp;/g, '').trim();
            const pack = match[3].replace(/&nbsp;/g, '').trim();
            const category = match[4].replace(/&nbsp;/g, '').trim();
            const company = match[5].replace(/&nbsp;/g, '').trim();
            const mrpRaw = match[6].replace(/&nbsp;/g, '').trim();
            const puRateRaw = match[7].replace(/&nbsp;/g, '').trim();

            if (product.toLowerCase() === '<b>product</b>' || product === '') {
                continue;
            }

            const mrp = parseFloat(mrpRaw);
            const puRate = parseFloat(puRateRaw);

            products.push({
                Product: product,
                Unit: unit,
                Pack: pack,
                Category: category,
                Company: company,
                MRP: isNaN(mrp) ? null : mrp,
                PuRate: isNaN(puRate) ? null : puRate
            });
        }

        console.log(`Found ${products.length} products to import.`);

        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');

        console.log('Inserting into database... This may take a minute.');
        const chunkSize = 5000;
        for (let i = 0; i < products.length; i += chunkSize) {
            const chunk = products.slice(i, i + chunkSize);
            await Product.insertMany(chunk);
            console.log(`Inserted ${i + chunk.length} / ${products.length}`);
        }

        console.log('Import successful!');
        process.exit(0);
    } catch (err) {
        console.error('Import failed:', err.message);
        process.exit(1);
    }
};

importData();
