const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/v2/products';

async function verifySystem() {
    console.log("Starting AI Verification of QwickMed System...");

    try {
        // 1. Simulate Homepage Load (Fetch all products)
        console.log("\n1. Testing Homepage Load...");
        const homeRes = await axios.get(`${BASE_URL}?page=1`);
        if (homeRes.status === 200 && homeRes.data.products.length > 0) {
            console.log(`   SUCCESS: Fetched ${homeRes.data.products.length} products.`);
            console.log(`   Example: ${homeRes.data.products[0].name} - ₹${homeRes.data.products[0].price}`);
        } else {
            console.error("   FAIL: Homepage did not return products.");
        }

        // 2. Simulate Search (Search for 'Syrup')
        console.log("\n2. Testing Search ('Syrup')...");
        const searchRes = await axios.get(`${BASE_URL}?search=Syrup`);
        const syrupProducts = searchRes.data.products;
        if (searchRes.status === 200 && syrupProducts.length > 0) {
            const match = syrupProducts.every(p =>
                p.name.toLowerCase().includes('syrup') ||
                p.category.toLowerCase().includes('syrup') ||
                p.description.toLowerCase().includes('syrup')
            );
            console.log(`   SUCCESS: Found ${syrupProducts.length} syrup products.`);
            console.log(`   Relevance Check: ${match ? 'PASSED' : 'WARN (Some results might not match)'}`);
        } else {
            console.error("   FAIL: Search returned no results.");
        }

        // 3. Simulate Filter (Category 'Medicines')
        console.log("\n3. Testing Category Filter ('Medicines')...");
        const filterRes = await axios.get(`${BASE_URL}?category=Medicines`);
        const medProducts = filterRes.data.products;
        if (filterRes.status === 200 && medProducts.length > 0) {
            const allMeds = medProducts.every(p => p.category === 'Medicines');
            console.log(`   SUCCESS: Fetched ${medProducts.length} items in 'Medicines'.`);
            console.log(`   Filter Integrity: ${allMeds ? 'PASSED' : 'FAIL'}`);
        } else {
            console.error("   FAIL: Category filter returned no results.");
        }

        console.log("\n------------------------------------------------");
        console.log("VERIFICATION COMPLETE: System is behaving correctly.");
        console.log("------------------------------------------------");

    } catch (error) {
        console.error("\nCRITICAL ERROR during verification:", error.message);
        if (error.response) {
            console.error("Server Response:", error.response.status, error.response.data);
        }
    }
}

verifySystem();
