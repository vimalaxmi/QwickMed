import React, { useState, useEffect } from 'react';
import { callApi } from '../api/api';
import { getCleanImageUrl } from '../utils/imageHelper';
import ProductCard from './ProductCard';

const ProductDetailsView = ({ productId, addToCart, showMessage }) => {
    const [product, setProduct] = useState(null);
    const [substitutes, setSubstitutes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [displayImg, setDisplayImg] = useState('');
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        if (!productId) return;

        const fetchProductData = async () => {
            setLoading(true);
            setError(null);
            setImageFailed(false);
            try {
                // Fetch product details
                const productData = await callApi(`/v2/products/${productId}`, 'GET');
                if (!productData) throw new Error("Product not found");
                setProduct(productData);

                // Fetch substitutes
                try {
                    const subsData = await callApi(`/v2/products/${productId}/substitutes`, 'GET');
                    setSubstitutes(subsData || []);
                } catch (subErr) {
                    console.error("Failed to fetch substitutes", subErr);
                }

            } catch (err) {
                console.error("Failed to load product details", err);
                setError(err.message || "Failed to load product details.");
            } finally {
                setLoading(false);
            }
        };

        fetchProductData();
        window.scrollTo(0, 0);
    }, [productId]);



    const getProductField = (...fields) => fields.reduce((value, field) => value || (product && product[field]), undefined);
    
    const productName = getProductField('Product', 'productName', 'name') || '';
    const mrpValue = getProductField('MRP', 'mrp', 'price');
    const companyName = getProductField('Company', 'company', 'brand');
    const unitInfo = getProductField('Unit', 'unit', 'packSize');
    const rawDescription = getProductField('description', 'Description');
    const rawIndications = getProductField('sub_category', 'subCategory', 'indications');
    const rawSideEffects = getProductField('sideEffects', 'SideEffects', 'sideEffect', 'SideEffect', 'side effect', 'Side Effect');
    const rawInteractions = getProductField('drugInteraction', 'drugInteractions', 'DrugInteraction', 'DrugInteractions', 'interaction', 'Interaction', 'interactaction', 'Interactaction', 'drug interaction', 'Drug Interaction');
    
    const img = getCleanImageUrl(product, productName);

    // Effect to fetch Wikipedia image for placeholders
    useEffect(() => {
        if (!product) return;
        
        if (img.includes('/images/placeholders/') && (product.saltComposition || product.Product)) {
            let isMounted = true;
            const fetchWikiImage = async () => {
                try {
                    const cleanSalt = (product.saltComposition || product.Product).split('+')[0].split('(')[0].trim();
                    if (!cleanSalt) return;
                    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=600&titles=${encodeURIComponent(cleanSalt)}&format=json&origin=*`;
                    const res = await fetch(url);
                    const data = await res.json();
                    
                    if (data && data.query && data.query.pages) {
                        const pages = data.query.pages;
                        const pageId = Object.keys(pages)[0];
                        if (pageId !== '-1' && pages[pageId].thumbnail && pages[pageId].thumbnail.source) {
                            if (isMounted) setDisplayImg(pages[pageId].thumbnail.source);
                        }
                    }
                } catch (e) {
                    // silently fail
                }
            };
            fetchWikiImage();
            return () => { isMounted = false; };
        } else {
            setDisplayImg(img);
        }
    }, [img, product]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-sky-600"></div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
                <p className="text-gray-700 text-lg">{error || "Product could not be loaded."}</p>
            </div>
        );
    }

    let formattedInteractions = null;
    if (rawInteractions) {
        if (typeof rawInteractions === 'string' && rawInteractions.trim().startsWith('{')) {
            try {
                const parsed = JSON.parse(rawInteractions);
                if (parsed.drug && Array.isArray(parsed.drug) && parsed.drug.length > 0) {
                    const list = parsed.drug.map((d, i) => {
                        const brand = parsed.brand && parsed.brand[i] ? ` (${parsed.brand[i]})` : '';
                        const effect = parsed.effect && parsed.effect[i] ? ` - ${parsed.effect[i]}` : '';
                        return `${d}${brand}${effect}`;
                    });
                    formattedInteractions = list.join(', ');
                }
            } catch (e) {
                // Keep null if parsing fails or just show raw if it's not empty?
                // Actually, if it looks like JSON but fails parsing, we could fallback to raw.
                formattedInteractions = rawInteractions;
            }
        } else {
            formattedInteractions = rawInteractions;
        }
    }

    let descriptionText = rawDescription || 'Not available';
    let extractedIndications = '';

    if (rawDescription) {
        // Split by period followed by a space or end of string to handle sentences
        const sentences = rawDescription.split(/\.\s+|\.$/);
        const descSentences = [];
        const indSentences = [];
        
        sentences.forEach(sentence => {
            if (!sentence.trim()) return;
            const lower = sentence.toLowerCase();
            if (lower.includes('used to treat') || lower.includes('used in the treatment') || lower.includes('indicated for') || lower.includes('used for')) {
                indSentences.push(sentence.trim() + '.');
            } else {
                descSentences.push(sentence.trim());
            }
        });
        
        if (indSentences.length > 0) {
            extractedIndications = indSentences.join(' ');
            descriptionText = descSentences.join('. ') + (descSentences.length > 0 ? '.' : '');
        }
    }

    const finalImg = displayImg || img;
    const shouldShowImage = finalImg && !finalImg.includes('placehold.co') && !imageFailed;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in-up">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-12 border border-gray-100">
                <div className="flex flex-col md:flex-row">
                    {/* Left: Product Image */}
                    {shouldShowImage && (
                        <div className="w-full md:w-5/12 bg-gray-50 flex items-center justify-center p-10 lg:p-16 relative border-b md:border-b-0 md:border-r border-gray-100">
                            <img 
                                src={finalImg} 
                                alt={productName} 
                                className="max-h-96 object-contain mix-blend-multiply transform hover:scale-105 transition-transform duration-500" 
                                onError={() => setImageFailed(true)}
                            />
                        </div>
                    )}
                    
                    {/* Right: Product Info */}
                    <div className={`w-full ${shouldShowImage ? 'md:w-7/12' : ''} p-8 lg:p-12 flex flex-col justify-center`}>
                        {companyName && (
                            <p className="text-sm md:text-base text-sky-600 font-bold uppercase tracking-widest mb-3">
                                {companyName}
                            </p>
                        )}
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
                            {productName}
                        </h1>
                        {unitInfo && <p className="text-lg text-gray-500 mb-8 font-medium">{unitInfo}</p>}
                        
                        <div className="space-y-6 mb-10">
                            {/* Composition */}
                            <div>
                                <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Composition</span>
                                <span className="text-gray-800 text-base leading-relaxed">{product.composition || product.saltComposition || 'Not available'}</span>
                            </div>

                            {/* Extracted Indications */}
                            {extractedIndications && (
                                <div>
                                    <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Indications</span>
                                    <span className="text-gray-800 text-base leading-relaxed text-justify block">{extractedIndications}</span>
                                </div>
                            )}

                            {/* Description */}
                            <div>
                                <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Description</span>
                                <span className="text-gray-800 text-base leading-relaxed text-justify block">{descriptionText}</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Sub Category */}
                                <div>
                                    <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Sub Category</span>
                                    <span className="text-gray-800 text-sm leading-relaxed">{rawIndications || 'Not available'}</span>
                                </div>

                                {/* Side Effects */}
                                <div>
                                    <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Side Effects</span>
                                    <span className="text-gray-800 text-sm leading-relaxed">{rawSideEffects || 'Not available'}</span>
                                </div>
                            </div>

                            {/* Drug Interactions (Only shown if available) */}
                            {formattedInteractions && (
                                <div>
                                    <span className="text-gray-500 font-semibold block mb-1 uppercase text-xs tracking-wider">Drug Interactions</span>
                                    <span className="text-gray-800 text-sm leading-relaxed">{formattedInteractions}</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="mt-auto flex flex-col sm:flex-row items-start sm:items-center justify-between border-t border-gray-100 pt-8">
                            <div className="mb-4 sm:mb-0">
                                <span className="text-sm text-gray-400 font-medium block mb-1">MRP Price</span>
                                <div className="text-4xl lg:text-5xl font-bold text-gray-900">
                                    {mrpValue ? `₹${Number(mrpValue).toFixed(2)}` : 'N/A'}
                                </div>
                            </div>
                            <button
                                className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white text-lg font-bold py-4 px-10 rounded-full shadow-lg hover:shadow-sky-500/30 transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={() => addToCart(product)}
                                disabled={!mrpValue}
                            >
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Substitutes Section */}
            <div className="mt-16">
                <h3 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
                    <span className="bg-sky-100 text-sky-600 p-2 rounded-xl">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </span>
                    Generic Substitutes
                </h3>

                {!loading && substitutes.length === 0 && (
                    <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 border-dashed">
                        <p className="text-gray-500 text-lg">No generic substitutes found for this product.</p>
                    </div>
                )}

                {!loading && substitutes.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {substitutes.map(substitute => (
                            <ProductCard 
                                key={substitute._id} 
                                product={substitute} 
                                addToCart={addToCart} 
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductDetailsView;
