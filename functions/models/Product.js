// functions/models/Product.js (Conceptual Update)
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    // ... other fields
    Product: { type: String, required: true }, // Renamed from productName
    Unit: { type: String },                   // Renamed from unit
    Pack: { type: Number },                   // New field or renamed from pack
    Category: { type: String },               // Renamed from category/therapyArea
    Company: { type: String },                // Renamed from company
    MRP: { type: Number },                    // Renamed from mrp
    // ... other fields like description, imageUrl, etc.
});

module.exports = mongoose.model('Product', productSchema);
