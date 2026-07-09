const axios = require('axios');

async function test1mg(query) {
    try {
        console.log(`Searching 1mg for: ${query}`);
        const searchRes = await axios.get(`https://www.1mg.com/api/v1/search/autocomplete?name=${encodeURIComponent(query)}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
                'Accept': 'application/json'
            }
        });
        
        const results = searchRes.data.results || [];
        // Find first allopathy drug
        const product = results.find(r => r.type === 'allopathy' && r.url_path.includes('/drugs/'));
        if (!product) {
            console.log('No valid product found in autocomplete.');
            return;
        }
        
        console.log(`Found product: ${product.name}, URL: ${product.url_path}`);
        
        const pageRes = await axios.get(`https://www.1mg.com${product.url_path}`, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36'
            }
        });
        
        const match = pageRes.data.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
        if (match && match[1]) {
            console.log(`Successfully found image URL: ${match[1]}`);
        } else {
            console.log('og:image not found on product page.');
        }
        
    } catch (error) {
        console.error('Error fetching from 1mg:', error.message);
    }
}

test1mg('dolo 650');
