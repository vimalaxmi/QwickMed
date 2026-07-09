const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const Product = require('./qwickmed-backend/models/Product');

// Load env variables
dotenv.config({ path: './qwickmed-backend/.env' });

const exportData = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected!');

        console.log('Fetching all products from the database...');
        // Fetch all products (lean() makes it much faster and uses less memory)
        const products = await Product.find({}).lean();
        console.log(`Successfully fetched ${products.length} products.`);

        // Create the folder "all products" if it doesn't exist
        const folderPath = path.join(__dirname, 'all products');
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath);
            console.log('Created folder: "all products"');
        }

        // Write the data to a JSON file inside the folder
        const filePath = path.join(folderPath, 'products_list.json');
        console.log('Saving data to file. This may take a moment...');
        fs.writeFileSync(filePath, JSON.stringify(products, null, 2), 'utf-8');
        
        console.log(`Done! All data has been saved to: ${filePath}`);
        
        process.exit(0);
    } catch (err) {
        console.error('Error exporting data:', err);
        process.exit(1);
    }
};

exportData();
