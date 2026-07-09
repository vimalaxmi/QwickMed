// importProducts.js
// This script is used to import dummy product data into Firestore.
// Run this from your project root: `node importProducts.js`

const admin = require('firebase-admin');

// IMPORTANT: Replace this with the path to your downloaded service account key file.
// Make sure this file is NOT committed to public version control (e.g., GitHub).
const serviceAccount = require('./serviceAccountKey.json'); // Adjust path if you placed it elsewhere

// Initialize Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore(); // Get Firestore instance

// Reference to your products collection
const PRODUCTS_COLLECTION = 'products';

// Dummy data (copied directly from your productController.js for consistency)
const dummyProducts = [
    { productName: "Paracetamol 500mg", mrp: 55.50, description: "Effective pain and fever relief.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Paracetamol", stock: 100, unit: "Tablet", pack: "10 strips", company: "ABC Pharma", category: "Analgesics", therapyArea: "Allopathy" },
    { productName: "Amoxicillin 250mg", mrp: 125.75, description: "Antibiotic for bacterial infections.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Amoxicillin", stock: 50, unit: "Capsule", pack: "10 capsules", company: "XYZ Labs", category: "Antibiotics", therapyArea: "Allopathy" },
    { productName: "Vitamin C 1000mg", mrp: 82.20, description: "Boosts immune system.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Vitamin+C", stock: 200, unit: "Tablet", pack: "30 tablets", company: "Healthify", category: "Vitamins", therapyArea: "General" },
    { productName: "Ibuprofen 400mg", mrp: 70.00, description: "Anti-inflammatory painkiller.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Ibuprofen", stock: 120, unit: "Tablet", pack: "15 tablets", company: "PharmaCorp", category: "Analgesics", therapyArea: "Allopathy" },
    { productName: "Antacid Tablets", mrp: 49.99, description: "Relief from heartburn and indigestion.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Antacid", stock: 80, unit: "Tablet", pack: "20 tablets", company: "DigiMed", category: "Digestive Health", therapyArea: "Allopathy" },
    { productName: "Cough Syrup (Ayurvedic)", mrp: 93.30, description: "Soothes coughs and sore throats with natural ingredients.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Cough+Syrup", stock: 70, unit: "Syrup", pack: "100ml bottle", company: "AyurLife", category: "Cough & Cold", therapyArea: "Ayurveda" },
    { productName: "Band-Aids (Assorted)", mrp: 32.25, description: "Protects minor cuts and scrapes.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Band-Aids", stock: 300, unit: "Box", pack: "20 pieces", company: "FirstAid Inc", category: "First Aid", therapyArea: "General" },
    { productName: "Thermometer (Digital)", mrp: 150.00, description: "Digital thermometer for accurate temperature reading.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Thermometer", stock: 40, unit: "Unit", pack: "1 piece", company: "MedEquip", category: "Medical Devices", therapyArea: "General" },
    { productName: "Homeopathic Calm Drops", mrp: 180.00, description: "Natural drops for anxiety and stress relief.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Calm+Drops", stock: 60, unit: "Drops", pack: "30ml bottle", company: "Hahnemann Labs", category: "Mental Wellness", therapyArea: "Homeopathy" },
    { productName: "Neem Face Wash", mrp: 110.00, description: "Ayurvedic face wash for clear skin.", imageUrl: "https://placehold.co/400x300/e0f2f7/007bff?text=Neem+Wash", stock: 90, unit: "Tube", pack: "100ml", company: "Patanjali", category: "Personal Care", therapyArea: "Ayurveda" }
];

async function importProducts() {
  try {
    console.log('Starting product data import to Firestore...');
    const productsRef = db.collection(PRODUCTS_COLLECTION);

    // Optional: Clear existing data before importing (be careful with this in production!)
    // const snapshot = await productsRef.get();
    // const batchDelete = db.batch();
    // snapshot.docs.forEach(doc => {
    //   batchDelete.delete(doc.ref);
    // });
    // await batchDelete.commit();
    // console.log('Cleared existing products (if any).');

    // Add each dummy product to Firestore
    const batch = db.batch();
    dummyProducts.forEach(product => {
      const newDocRef = productsRef.doc(); // Let Firestore auto-generate a document ID
      batch.set(newDocRef, {
        ...product,
        createdAt: admin.firestore.FieldValue.serverTimestamp() // Add server timestamp for creation
      });
    });

    await batch.commit();
    console.log(`Successfully imported ${dummyProducts.length} products to Firestore collection: "${PRODUCTS_COLLECTION}"`);
    process.exit(0); // Exit successfully
  } catch (error) {
    console.error('Error importing products:', error);
    process.exit(1); // Exit with error
  }
}

importProducts();
