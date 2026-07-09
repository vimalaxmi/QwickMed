const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const dummyProducts = [
    { Product: "Paracetamol 500mg", MRP: 55.50, description: "Effective pain and fever relief.", sideEffects: "Mild rash, nausea in rare cases", drugInteractions: "May interact with warfarin and other blood thinners", indications: "For mild to moderate pain, headache, fever", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Paracetamol", balanceQuantity: 100, Unit: "Tablet", Pack: "10 strips", Company: "ABC Pharma", Category: "Analgesics" },
    { Product: "Amoxicillin 250mg", MRP: 125.75, description: "Antibiotic for bacterial infections.", sideEffects: "Diarrhea, nausea, allergic reactions in sensitive patients", drugInteractions: "Reduces effectiveness of oral contraceptives", indications: "For bacterial infections including ear, throat, and urinary tract infections", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Amoxicillin", balanceQuantity: 50, Unit: "Capsule", Pack: "10 capsules", Company: "XYZ Labs", Category: "Antibiotics" },
    { Product: "Vitamin C 1000mg", MRP: 82.20, description: "Boosts immune system.", sideEffects: "Kidney stones at very high doses, mild stomach upset", drugInteractions: "May interfere with blood test results if taken just before testing", indications: "For immune support, prevention of common cold, antioxidant effect", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Vitamin+C", balanceQuantity: 200, Unit: "Tablet", Pack: "30 tablets", Company: "Healthify", Category: "Vitamins" },
    { Product: "Ibuprofen 400mg", MRP: 70.00, description: "Anti-inflammatory painkiller.", sideEffects: "Stomach upset, heartburn, dizziness", drugInteractions: "Do not combine with aspirin or other NSAIDs. Reduces effectiveness of blood pressure medications", indications: "For pain, inflammation, fever, and menstrual cramps", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Ibuprofen", balanceQuantity: 120, Unit: "Tablet", Pack: "15 tablets", Company: "PharmaCorp", Category: "Analgesics" },
    { Product: "Antacid Tablets", MRP: 49.99, description: "Relief from heartburn and indigestion.", sideEffects: "Constipation or diarrhea depending on formulation, metallic taste", drugInteractions: "May reduce absorption of other medications if taken simultaneously", indications: "For heartburn, acid reflux, indigestion, and stomach upset", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Antacid", balanceQuantity: 80, Unit: "Tablet", Pack: "20 tablets", Company: "DigiMed", Category: "Digestive Health" },
    { Product: "Cough Syrup (Ayurvedic)", MRP: 93.30, description: "Soothes coughs and sore throats with natural ingredients.", sideEffects: "Drowsiness, mild dizziness in some individuals", drugInteractions: "May enhance effects of sedatives and alcohol", indications: "For dry and wet cough, sore throat, and respiratory comfort", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Cough+Syrup", balanceQuantity: 70, Unit: "Syrup", Pack: "100ml bottle", Company: "AyurLife", Category: "Cough & Cold" },
    { Product: "Band-Aids (Assorted)", MRP: 32.25, description: "Protects minor cuts and scrapes.", sideEffects: "Rare allergic reactions to adhesive, skin irritation", drugInteractions: "None known", indications: "For protection of minor cuts, scrapes, and wounds", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Band-Aids", balanceQuantity: 300, Unit: "Box", Pack: "20 pieces", Company: "FirstAid Inc", Category: "First Aid" },
    { Product: "Thermometer (Digital)", MRP: 150.00, description: "Digital thermometer for accurate temperature reading.", sideEffects: "Not applicable - medical device", drugInteractions: "Not applicable - medical device", indications: "For accurate body temperature measurement", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Thermometer", balanceQuantity: 40, Unit: "Unit", Pack: "1 piece", Company: "MedEquip", Category: "Medical Devices" },
    { Product: "Homeopathic Calm Drops", MRP: 180.00, description: "Natural drops for anxiety and stress relief.", sideEffects: "Minimal, well-tolerated, possible mild drowsiness", drugInteractions: "Generally safe but consult if on other medications", indications: "For anxiety, stress relief, and emotional balance", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Calm+Drops", balanceQuantity: 60, Unit: "Drops", Pack: "30ml bottle", Company: "Hahnemann Labs", Category: "Mental Wellness" },
    { Product: "Neem Face Wash", MRP: 110.00, description: "Ayurvedic face wash for clear skin.", sideEffects: "Possible mild drying, rare allergic reactions", drugInteractions: "Not applicable - topical product", indications: "For clear, healthy skin, acne prevention, and natural cleansing", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Neem+Wash", balanceQuantity: 90, Unit: "Tube", Pack: "100ml", Company: "Patanjali", Category: "Personal Care" }
];

const importData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');

        await Product.deleteMany(); // Clear existing data
        console.log('Data Destroyed...');

        await Product.insertMany(dummyProducts);
        console.log('Data Imported...');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

importData();
