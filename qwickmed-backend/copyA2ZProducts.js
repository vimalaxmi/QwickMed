require('dotenv').config();
const { MongoClient } = require('mongodb');

async function copyData() {
    const uri = process.env.MONGO_URI;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log("Connected to MongoDB cluster.");

        const a2zDb = client.db('A2Z');
        const targetDb = client.db('QwickMed'); // Explicitly QwickMed

        const a2zProducts = await a2zDb.collection('products').find({}).toArray();
        console.log(`Found ${a2zProducts.length} products in A2Z db.`);

        if (a2zProducts.length > 0) {
            await targetDb.collection('product').deleteMany({}); // Use 'product' as the collection name
            console.log("Cleared existing products in QwickMed db 'product' collection.");

            await targetDb.collection('product').insertMany(a2zProducts);
            console.log(`Successfully copied ${a2zProducts.length} products to QwickMed db 'product' collection.`);
        } else {
            console.log("No products found to copy.");
        }

    } catch (err) {
        console.error("Error during copy:", err);
    } finally {
        await client.close();
    }
}

copyData();
