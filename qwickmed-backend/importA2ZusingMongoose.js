require('dotenv').config();
const mongoose = require('mongoose');
const { MongoClient } = require('mongodb');
const Product = require('./models/Product');

async function copy() {
    await mongoose.connect(process.env.MONGO_URI);
    const client = new MongoClient(process.env.MONGO_URI);
    await client.connect();
    
    const a2zProducts = await client.db('A2Z').collection('products').find({}).toArray();
    console.log(`Found ${a2zProducts.length} in A2Z`);
    
    await Product.deleteMany({});
    console.log('Cleared target products');
    
    // Convert to regular objects and remove _id if needed or keep it. insertMany handles array of objects
    await Product.insertMany(a2zProducts);
    console.log('Inserted products via Mongoose!');
    
    await mongoose.disconnect();
    await client.close();
}
copy().catch(console.error);
