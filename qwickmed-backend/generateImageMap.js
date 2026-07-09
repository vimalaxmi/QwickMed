const mongoose = require('mongoose');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const Product = require('./models/Product');

const normalizeForMatching = (text) => {
    if (!text) return '';
    return text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');
};

async function main() {
    try {
        console.log('Connecting to DB...');
        await mongoose.connect(process.env.MONGO_URI);
        
        console.log('Reading Images directory...');
        const imagesPath = path.join(__dirname, '../Images');
        const files = await fs.readdir(imagesPath);
        const availableImages = files.filter(file => /\.(jpg|jpeg|png)$/i.test(file));
        
        console.log(`Found ${availableImages.length} images.`);
        
        // Pre-process images
        const preprocessedImages = availableImages.map(img => {
            const imageName = normalizeForMatching(img.replace(/\.(jpg|jpeg|png)$/i, ''));
            return {
                original: img,
                imageName: imageName,
                prefix: imageName.split('_')[0]
            };
        });
        
        console.log('Fetching all products...');
        const products = await Product.find({}).lean();
        console.log(`Fetched ${products.length} products.`);
        
        const imageMap = {};
        let matchCount = 0;
        
        for (const product of products) {
            const productNames = [
                product.name,
                product.product_name,
                product.productName,
                product.Product,
                `${product.name || product.product_name}_${product.saltComposition || product.salt_composition || ''}`,
            ].filter(Boolean);
            
            let matched = null;
            for (const productName of productNames) {
                const normalizedName = normalizeForMatching(productName);
                if (!normalizedName) continue;
                
                // Optimized inner loop
                for (let i = 0; i < preprocessedImages.length; i++) {
                    const pi = preprocessedImages[i];
                    if (pi.imageName === normalizedName || normalizedName.startsWith(pi.imageName) || normalizedName.startsWith(pi.prefix + '_')) {
                        matched = pi.original;
                        break;
                    }
                }
                if (matched) break;
            }
            
            if (matched) {
                imageMap[product._id.toString()] = matched;
                matchCount++;
            }
        }
        
        console.log(`Matched ${matchCount} products with images.`);
        
        await fs.writeFile(path.join(__dirname, 'imageMap.json'), JSON.stringify(imageMap, null, 2));
        console.log('Successfully saved imageMap.json');
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

main();
