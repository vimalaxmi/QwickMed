// src/products/ProductCard.js
import React, { useState, useEffect } from 'react';
import { getCleanImageUrl } from '../utils/imageHelper';

const ProductCard = ({ product, addToCart }) => {
    const productName = product?.Product || product?.productName || product?.name || '';
    const defaultImg = getCleanImageUrl(product, productName);
    const [displayImg, setDisplayImg] = useState(defaultImg);

    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        // Reset failed state when image changes
        setImageFailed(false);
        // If image is a placeholder, try to find a real image from Wikipedia based on salt composition
        if (product && defaultImg.includes('/images/placeholders/') && product.saltComposition) {
            let isMounted = true;
            const fetchWikiImage = async () => {
                try {
                    const cleanSalt = product.saltComposition.split('+')[0].split('(')[0].trim();
                    if (!cleanSalt) return;
                    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=400&titles=${encodeURIComponent(cleanSalt)}&format=json&origin=*`;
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
                    // silently fail and keep placeholder
                }
            };
            fetchWikiImage();
            return () => { isMounted = false; };
        } else {
            setDisplayImg(defaultImg);
        }
    }, [defaultImg, product]);

    if (!product || !product._id) return null;

    const mrpValue = product.MRP || product.mrp || product.price;
    const companyName = product.Company || product.company || product.brand;
    const unitInfo = product.Unit || product.unit || product.packSize;
    
    // Check if image is a placeholder or has failed
    const shouldShowImage = displayImg && !displayImg.includes('placehold.co') && !imageFailed;

    return (
        <>
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden group">
                {/* Image Section - Gray background for pop */}
                {shouldShowImage && (
                    <div 
                        className="relative h-48 sm:h-56 w-full p-6 flex justify-center items-center bg-slate-50 cursor-pointer overflow-hidden border-b border-slate-100" 
                        onClick={() => window.open('#product/' + product._id, '_blank')}
                    >
                        <img
                            src={displayImg}
                            alt={productName}
                            className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500 ease-out"
                            loading="lazy"
                            onError={() => setImageFailed(true)}
                        />
                    </div>
                )}

                {/* Content Section */}
                <div className="p-5 flex flex-col flex-grow bg-white">
                    {/* Brand & Name */}
                    <div className="mb-3">
                        {companyName && (
                            <p className="text-[10px] sm:text-xs text-sky-600 font-bold uppercase tracking-wider mb-1 line-clamp-1">{companyName}</p>
                        )}
                        <h3 
                            className="font-bold text-slate-800 text-sm sm:text-base leading-tight cursor-pointer hover:text-sky-600 transition-colors line-clamp-2"
                            onClick={() => window.open('#product/' + product._id, '_blank')}
                        >
                            {productName}
                        </h3>
                    </div>

                    {/* Unit/Pack Size */}
                    {unitInfo && (
                        <p className="text-xs sm:text-sm text-slate-500 mb-4">{unitInfo}</p>
                    )}
                    
                    {/* Price and Action */}
                    <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-50">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">MRP</span>
                            <span className="font-extrabold text-lg sm:text-xl text-slate-900">
                                {mrpValue ? `₹${Number(mrpValue).toFixed(2)}` : 'N/A'}
                            </span>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                addToCart(product);
                            }}
                            disabled={!mrpValue}
                            className="flex items-center justify-center bg-white border-2 border-sky-100 text-sky-600 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-700 font-bold p-2.5 sm:px-5 sm:py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed group-hover:bg-sky-600 group-hover:border-sky-600 group-hover:text-white"
                            aria-label={`Add ${productName} to cart`}
                        >
                            <span className="hidden sm:inline">Add</span>
                            <i className="fas fa-plus sm:hidden"></i>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductCard;
