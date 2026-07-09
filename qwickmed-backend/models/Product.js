// models/Product.js
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    // User's provided structure
    name: { type: String },
    brand: { type: String },
    price: { type: Number },
    originalPrice: { type: Number },
    description: { type: String },
    category: { type: String },
    image: { 
        type: String, 
        description: "Filename of the product image from the Images folder (e.g., 'Amoxicillin_500mg_Capsule.jpg')"
    },
    imageFilename: { 
        type: String, 
        description: "Mapped image filename from the Images folder for automatic linking" 
    },
    prescription: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    stock: { type: Number, default: 0 },
    saltComposition: { type: String },
    imageSource: { type: String },

    // Medical information fields
    sideEffects: { type: String },
    drugInteractions: { type: String },
    indications: { type: String },

    // Fallback/A2Z specific fields
    Product: { type: String },
    Company: { type: String },
    MRP: { type: Number },
    Unit: { type: String },
    Pack: { type: String },
    Category: { type: String },
    imageUrl: { type: String },
    balanceQuantity: { type: Number },

    // QwickMed product catalog fields
    sub_category: { type: String },
    product_name: { type: String },
    salt_composition: { type: String },
    product_price: { type: String },
    product_manufactured: { type: String },
    medicine_desc: { type: String },
    side_effects: { type: String },
    drug_interactions: { type: mongoose.Schema.Types.Mixed },
    
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, { strict: false });

module.exports = mongoose.model('Product', productSchema, 'products');
