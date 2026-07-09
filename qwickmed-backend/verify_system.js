const axios = require('axios');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://localhost:5000/api/v2/products';
const IMAGE_BASE = 'http://localhost:5000/images';
const LOCAL_IMAGE_DIR = path.join('C:', 'Users', 'sures', 'Downloads', 'A2Z', 'Images');

async function checkRandomization() {
    console.log("1. Testing Randomization...");
    try {
        const res1 = await axios.get(`${BACKEND_URL}?random=true&limit=5`);
        const res2 = await axios.get(`${BACKEND_URL}?random=true&limit=5`);

        const ids1 = res1.data.products.map(p => p._id);
        const ids2 = res2.data.products.map(p => p._id);

        console.log("   Set 1 IDs:", ids1);
        console.log("   Set 2 IDs:", ids2);

        if (ids1[0] !== ids2[0]) {
            console.log("✅ Randomization Verified: Sets are different.");
            return res1.data.products; // Return list
        } else {
            console.error("❌ Randomization Failed: Sets appear identical.");
            return null;
        }
    } catch (err) {
        console.error("❌ Randomization Test Error:", err.message);
        return null;
    }
}

async function checkImage(product) {
    if (!product || !product.image) {
        console.log("   ⚠️ No product image to test for:", product.name);
        return;
    }

    let imageUrl;
    if (product.image.startsWith('/')) {
        imageUrl = `http://localhost:5000${product.image}`;
    } else {
        imageUrl = `${IMAGE_BASE}/${product.image}`;
    }

    // console.log(`   Fetching: ${imageUrl}`);

    try {
        const res = await axios.head(imageUrl);
        if (res.status === 200) {
            console.log(`   ✅ OK: ${product.image}`);
        } else {
            console.error(`   ❌ Failed (${res.status}): ${product.image}`);
        }
    } catch (err) {
        console.error(`   ❌ Error for [${product.image}]: ${err.message}`);
    }
}

async function run() {
    console.log("--- AI SELF-CHECK STARTED ---");
    const products = await checkRandomization();
    if (products) {
        console.log(`\n2. Testing Image Accessibility for ${products.length} items...`);
        for (const p of products) {
            await checkImage(p);
        }
    }
    console.log("--- CHECK COMPLETE ---");
}

run();
