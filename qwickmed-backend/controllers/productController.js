// controllers/productController.js
console.log("!!! PRODUCT CONTROLLER LOADED !!!");
const Product = require('../models/Product');

let imageMap = {};
try {
    imageMap = require('../imageMap.json');
    console.log(`Loaded image map with ${Object.keys(imageMap).length} entries`);
} catch (e) {
    console.log("No imageMap.json found, skipping fast image linking");
}

// Helper function to escape special regex characters (including backslash)
const escapeRegex = (text) =>
    text ? text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';

const parsePrice = (value) => {
    if (typeof value === 'number') return value;
    if (!value) return undefined;
    const parsed = parseFloat(String(value).replace(/[^0-9.]/g, ''));
    return Number.isFinite(parsed) ? parsed : undefined;
};

const formatDrugInteractions = (value) => {
    if (!value || typeof value !== 'object') return value;

    const drugs = Array.isArray(value.drug) ? value.drug : [];
    const brands = Array.isArray(value.brand) ? value.brand : [];
    const effects = Array.isArray(value.effect) ? value.effect : [];

    if (!drugs.length) return JSON.stringify(value);

    return drugs.map((drug, index) => {
        const brand = brands[index] ? ` (${String(brands[index]).trim()})` : '';
        const effect = effects[index] ? ` - ${effects[index]}` : '';
        return `${drug}${brand}${effect}`;
    }).join(', ');
};

const normalizeProduct = (product) => {
    const item = typeof product.toObject === 'function' ? product.toObject() : product;
    const price = parsePrice(item.MRP ?? item.mrp ?? item.price ?? item.product_price);

    let matchedImage = imageMap[item._id ? item._id.toString() : ''];
    let productNameFallback = item.Product || item.productName || item.name || item.product_name || 'Product';
    // Shorten long names for the placeholder so it fits nicely
    let shortName = productNameFallback.split(' ').slice(0, 3).join(' ');
    let finalImageUrl = `https://placehold.co/400x300/ffffff/0284c7?text=${encodeURIComponent(shortName)}&font=roboto`;
    
    if (matchedImage) {
        finalImageUrl = `http://localhost:5000/images/${encodeURIComponent(matchedImage)}`;
    } else if (item.imageUrl && item.imageUrl.startsWith('http')) {
        finalImageUrl = item.imageUrl;
    } else if (item.image) {
        finalImageUrl = `http://localhost:5000/images/${encodeURIComponent(item.image)}`;
    }

    return {
        ...item,
        Product: item.Product || item.productName || item.name || item.product_name,
        productName: item.productName || item.product_name || item.Product || item.name,
        name: item.name || item.product_name || item.productName || item.Product,
        Company: item.Company || item.company || item.brand || item.product_manufactured,
        company: item.company || item.product_manufactured || item.Company || item.brand,
        MRP: item.MRP ?? item.mrp ?? price,
        mrp: item.mrp ?? item.MRP ?? price,
        price,
        Category: item.Category || item.category || item.sub_category,
        category: item.category || item.sub_category || item.Category,
        description: item.description || item.medicine_desc,
        saltComposition: item.saltComposition || item.salt_composition,
        indications: item.sub_category,
        sideEffects: item.sideEffects || item.side_effects,
        drugInteractions: item.drugInteractions || formatDrugInteractions(item.drug_interactions),
        imageUrl: finalImageUrl,
        inStock: item.inStock !== undefined ? item.inStock : true,
    };
};

const uniqueProducts = (products) => {
    const seen = new Set();

    return products.map(normalizeProduct).filter((product) => {
        const key = (product.productName || product.Product || product.name || product._id || '')
            .toString()
            .trim()
            .toLowerCase();

        if (!key || seen.has(key)) return false;
        seen.add(key);
        return true;
    });
};

// IMAGE LINKING UTILITIES
// Helper function to sanitize and normalize product names for image matching
const normalizeForMatching = (text) => {
    if (!text) return '';
    return text
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .replace(/[^a-z0-9_]/g, ''); // Remove special characters except underscores
};

// Helper function to find matching image filename for a product
const findMatchingImage = (product, availableImages = []) => {
    const productNames = [
        product.name,
        product.product_name,
        product.productName,
        product.Product,
        `${product.name || product.product_name}_${product.saltComposition || product.salt_composition || ''}`,
    ].filter(Boolean);

    // Try exact match first
    for (const productName of productNames) {
        const normalizedName = normalizeForMatching(productName);
        
        // Look for images that start with normalized product name
        const matches = availableImages.filter(img => {
            const imageName = normalizeForMatching(img.replace('.jpg', '').replace('.jpeg', '').replace('.png', ''));
            return imageName.includes(normalizedName) || normalizedName.includes(imageName.split('_')[0]);
        });

        if (matches.length > 0) {
            return matches[0]; // Return first match
        }
    }

    return null; // No match found
};

// Get list of available images from the Images folder
const getAvailableImages = async () => {
    try {
        const fs = require('fs').promises;
        const path = require('path');
        const imagesPath = path.join(__dirname, '../../Images');
        
        const files = await fs.readdir(imagesPath);
        return files.filter(file => /\.(jpg|jpeg|png)$/i.test(file));
    } catch (error) {
        console.error('Error reading images directory:', error.message);
        return [];
    }
};


// @desc    Get product suggestions for autocomplete
// @route   GET /api/products/suggestions
// @access  Public
exports.getSuggestions = async (req, res) => {
    try {
        const { search } = req.query;
        if (!search || search.length < 2) {
            return res.json([]);
        }

        const escapedSearch = escapeRegex(search);
        
        // Find top 8 matching names/products
        const suggestions = await Product.find({
            $or: [
                { name: { $regex: escapedSearch, $options: 'i' } },
                { productName: { $regex: escapedSearch, $options: 'i' } },
                { Product: { $regex: escapedSearch, $options: 'i' } },
                { product_name: { $regex: escapedSearch, $options: 'i' } }
            ]
        })
        .select('name productName Product product_name')
        .limit(8);

        // Map to a flat list of unique names
        const uniqueNames = [...new Set(suggestions.map(p => p.name || p.productName || p.Product || p.product_name))];
        
        res.json(uniqueNames);
    } catch (error) {
        console.error('Error fetching suggestions:', error.message);
        res.status(500).json([]);
    }
};

// @desc    Get a single product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json(normalizeProduct(product));
    } catch (error) {
        console.error('Error fetching product details:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching product details.' });
    }
};

// @desc    Get all products with search, filter, and pagination
// @route   GET /api/products
// @access  Public
exports.getAllProducts = async (req, res) => {
    console.log("!!! GET PRODUCTS CONTROLLER HIT !!!");
    try {
        const checkCount = await Product.countDocuments({});
        console.log(`[DEBUG] Total products in DB visible to controller: ${checkCount}`);

        const { search, startsWith, category } = req.query;
        const page = Math.max(1, parseInt(req.query.page) || 1); // Enforce default page 1
        const limit = Math.max(1, parseInt(req.query.limit) || 20); // Enforce default limit 20

        const filters = [];

        // Search filter (case-insensitive)
        if (search) {
            const escapedSearch = escapeRegex(search);
            filters.push({
                $or: [
                    { name: { $regex: escapedSearch, $options: 'i' } },
                    { productName: { $regex: escapedSearch, $options: 'i' } },
                    { Product: { $regex: escapedSearch, $options: 'i' } },
                    { product_name: { $regex: escapedSearch, $options: 'i' } },
                    { brand: { $regex: escapedSearch, $options: 'i' } },
                    { company: { $regex: escapedSearch, $options: 'i' } },
                    { Company: { $regex: escapedSearch, $options: 'i' } },
                    { product_manufactured: { $regex: escapedSearch, $options: 'i' } },
                    { description: { $regex: escapedSearch, $options: 'i' } },
                    { medicine_desc: { $regex: escapedSearch, $options: 'i' } },
                    { saltComposition: { $regex: escapedSearch, $options: 'i' } },
                    { salt_composition: { $regex: escapedSearch, $options: 'i' } }
                ],
            });
        }

        // StartsWith filter (case-insensitive)
        if (startsWith) {
            const escapedStartsWith = escapeRegex(startsWith);
            filters.push({
                $or: [
                    { name: { $regex: `^${escapedStartsWith}`, $options: 'i' } },
                    { productName: { $regex: `^${escapedStartsWith}`, $options: 'i' } },
                    { Product: { $regex: `^${escapedStartsWith}`, $options: 'i' } },
                    { product_name: { $regex: `^${escapedStartsWith}`, $options: 'i' } }
                ]
            });
        }

        // Category filter (case-insensitive)
        if (category) {
            const virtualCategories = ['Tablets', 'Capsules', 'Creams', 'Gels', 'Ointments'];
            const virtualMap = {
                'Tablets': 'Tablet',
                'Capsules': 'Capsule',
                'Creams': 'Cream',
                'Gels': 'Gel',
                'Ointments': 'Ointment'
            };

            if (virtualCategories.includes(category) || virtualMap[category]) {
                const keyword = virtualMap[category] || category;
                filters.push({
                    $or: [
                        { Product: { $regex: keyword, $options: 'i' } },
                        { product_name: { $regex: keyword, $options: 'i' } }
                    ]
                });
            } else {
                const escapedCategory = escapeRegex(category);
                filters.push({
                    $or: [
                        { category: { $regex: escapedCategory, $options: 'i' } },
                        { Category: { $regex: escapedCategory, $options: 'i' } },
                        { sub_category: { $regex: escapedCategory, $options: 'i' } },
                    ]
                });
            }
        }

        // Build final query
        const query = filters.length > 0 ? { $and: filters } : {};

        // Logging query for debugging
        console.log('Final MongoDB Query:', JSON.stringify(query, null, 2));

        // Check for Random flag
        if (req.query.random === 'true') {
            console.log("Fetching RANDOM products sample...");
            const products = await Product.aggregate([
                { $match: query }, // Apply filters if any (though usually empty for home)
                { $sample: { size: limit } }
            ]);

            // For random, we don't really have pages, but let's just return what we got
            const uniqueProductList = uniqueProducts(products);

            return res.json({
                products: uniqueProductList,
                currentPage: 1,
                totalPages: 1,
                totalProducts: uniqueProductList.length
            });
        }

        const skip = (page - 1) * limit;

        const totalProducts = await Product.countDocuments(query);
        const products = await Product.find(query)
            .sort({ name: 1, productName: 1, Product: 1, product_name: 1 }) // Sort by supported product name fields
            .skip(skip)
            .limit(limit);

        const totalPages = Math.ceil(totalProducts / limit);
        const currentPage = page;

        const uniqueProductList = uniqueProducts(products);

        // Return response
        res.json({
            products: uniqueProductList,
            currentPage,
            totalPages,
            totalProducts,
        });

    } catch (error) {
        console.error('Error fetching products (server):', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching products.' });
    }
};

// @desc    Get generic substitutes for a product
// @route   GET /api/products/:id/substitutes
// @access  Public
exports.getSubstitutes = async (req, res) => {
    try {
        const productId = req.params.id;
        
        // Find the target product to get its salt composition
        const targetProduct = await Product.findById(productId);
        
        if (!targetProduct) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        
        const saltComposition = targetProduct.saltComposition || targetProduct.salt_composition;

        if (!saltComposition) {
            return res.json([]); // No substitutes if no salt composition
        }

        // Find other products with the exact same salt composition, excluding the target product itself
        const substitutes = await Product.find({
            $or: [
                { saltComposition },
                { salt_composition: saltComposition }
            ],
            _id: { $ne: productId }
        }).sort({ price: 1 }); // Sort by price ascending (cheapest first)
        
        res.json(uniqueProducts(substitutes));
        
    } catch (error) {
        console.error('Error fetching substitutes:', error.message);
        res.status(500).json({ success: false, message: 'Server error fetching substitutes.' });
    }
};

// @desc    Link a product to an image from the Images folder
// @route   PUT /api/products/:id/link-image
// @access  Private/Admin
exports.linkProductImage = async (req, res) => {
    try {
        const { productId } = req.params;
        const { imageFilename } = req.body;

        if (!imageFilename) {
            return res.status(400).json({ success: false, message: 'imageFilename is required' });
        }

        // Validate that image exists
        const availableImages = await getAvailableImages();
        if (!availableImages.includes(imageFilename)) {
            return res.status(404).json({ 
                success: false, 
                message: `Image file not found: ${imageFilename}`,
                availableImages: availableImages.slice(0, 10) // Return first 10 as reference
            });
        }

        // Update product with image
        const product = await Product.findByIdAndUpdate(
            productId,
            { 
                image: imageFilename,
                imageFilename: imageFilename
            },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({ 
            success: true, 
            message: 'Product image linked successfully',
            product: normalizeProduct(product)
        });
    } catch (error) {
        console.error('Error linking product image:', error.message);
        res.status(500).json({ success: false, message: 'Server error linking product image.' });
    }
};

// @desc    Auto-match and link all products with available images
// @route   POST /api/products/batch/auto-link-images
// @access  Private/Admin
exports.autoLinkProductImages = async (req, res) => {
    try {
        const availableImages = await getAvailableImages();
        console.log(`Found ${availableImages.length} images in the Images folder`);

        // Get all products
        const products = await Product.find({});
        console.log(`Processing ${products.length} products...`);

        let linkedCount = 0;
        const results = [];

        // Process each product
        for (const product of products) {
            const matchedImage = findMatchingImage(product, availableImages);
            
            if (matchedImage) {
                // Update product with matched image
                await Product.findByIdAndUpdate(product._id, {
                    image: matchedImage,
                    imageFilename: matchedImage
                });
                linkedCount++;
                results.push({
                    productId: product._id,
                    productName: product.name || product.product_name || product.Product,
                    linkedImage: matchedImage,
                    status: 'linked'
                });
            } else {
                results.push({
                    productId: product._id,
                    productName: product.name || product.product_name || product.Product,
                    linkedImage: null,
                    status: 'no_match'
                });
            }
        }

        res.json({
            success: true,
            message: `Auto-linked ${linkedCount} out of ${products.length} products`,
            linkedCount,
            totalProducts: products.length,
            details: results // Include details for debugging
        });
    } catch (error) {
        console.error('Error auto-linking images:', error.message);
        res.status(500).json({ success: false, message: 'Server error auto-linking images.' });
    }
};

// @desc    Get available images from Images folder
// @route   GET /api/products/images/available
// @access  Public
exports.getAvailableProductImages = async (req, res) => {
    try {
        const availableImages = await getAvailableImages();
        res.json({
            success: true,
            count: availableImages.length,
            images: availableImages
        });
    } catch (error) {
        console.error('Error getting available images:', error.message);
        res.status(500).json({ success: false, message: 'Server error getting available images.' });
    }
};

// @desc    Find potential image matches for a specific product
// @route   GET /api/products/:id/find-image-match
// @access  Public
exports.findImageMatch = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const availableImages = await getAvailableImages();
        const matchedImage = findMatchingImage(product, availableImages);

        res.json({
            success: true,
            product: {
                id: product._id,
                name: product.name || product.product_name || product.Product,
                currentImage: product.image || product.imageFilename || null
            },
            matchedImage: matchedImage,
            matchStatus: matchedImage ? 'matched' : 'no_match'
        });
    } catch (error) {
        console.error('Error finding image match:', error.message);
        res.status(500).json({ success: false, message: 'Server error finding image match.' });
    }
};
