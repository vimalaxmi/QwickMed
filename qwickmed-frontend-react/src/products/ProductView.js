// src/products/ProductView.js
import React, { useState, useEffect, useRef } from 'react';
import ProductCard from './ProductCard';
import { PRODUCT_CATEGORIES } from '../config/constants';

const ProductView = ({
    products,
    currentPage,
    isLoading,
    totalProducts,
    totalPages,
    searchTerm,
    selectedTherapyAreaFilter,
    setCurrentPage,
    setSearchTerm,
    setSelectedTherapyAreaFilter,
    addToCart
}) => {
    const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
    const productContentRef = useRef(null); // Ref for the content area

    // Scroll to top of product list on page change
    useEffect(() => {
        // Only scroll if the ref is attached to an element
        if (productContentRef.current) {
            // A small timeout can help ensure the scroll happens after the render is fully painted
            setTimeout(() => {
                productContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }, [currentPage]); // Dependency array ensures this runs only when the page number changes

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1); // Reset to first page on new search
    };

    const handleCategoryCheckboxChange = (categoryName) => {
        // If the clicked category is already selected, unselect it.
        // Otherwise, select the new category. This makes checkboxes behave like exclusive radio buttons for the backend.
        if (selectedTherapyAreaFilter === categoryName) {
            setSelectedTherapyAreaFilter(''); // Clear filter
        } else {
            setSelectedTherapyAreaFilter(categoryName); // Set new filter
        }
        setSearchTerm(''); // Clear general search when a category is selected/unselected
        setCurrentPage(1); // Reset to first page on new filter
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedTherapyAreaFilter('');
        setCurrentPage(1);
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1);
        }
    };

    return (
        <section id="products" className="page bg-white p-8 rounded-lg shadow-xl">
            {/* Title styled to match the sky theme */}
            <h2 className="text-4xl font-bold text-center text-sky-700 mb-8">Our Products</h2>
            <p className="text-center text-gray-600 text-lg mb-6">
                Explore our extensive range of medicines and healthcare products. Use the search bar and filters to find specific items or browse our collection.
            </p>

            {/* Mobile Filter Toggle Button */}
            <div className="md:hidden mb-4">
                <button
                    onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                    className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                    <i className="fas fa-filter"></i>
                    {isFilterPanelOpen ? 'Hide Filters' : 'Show Filters'}
                </button>
            </div>

            {/* Main Content: Filters Sidebar and Product Display */}
            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Sidebar for Filters and Search */}
                <div className={`${isFilterPanelOpen ? 'block' : 'hidden'} md:block w-full md:w-1/4 bg-gray-50 p-6 rounded-lg shadow-md flex flex-col space-y-6`}>
                    {/* Search Bar */}
                    <div>
                        <label htmlFor="product-search" className="block text-gray-700 text-lg font-medium mb-2">Search Products</label>
                        <input
                            type="text"
                            id="product-search"
                            placeholder="Search by name, company..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent text-lg"
                            value={searchTerm}
                            onChange={handleSearchChange}
                        />
                    </div>



                    {/* Reset Button */}
                    <div>
                        <button
                            onClick={handleClearFilters}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 shadow-md mt-4"
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* Right Content Area for Products */}
                <div ref={productContentRef} className="w-full md:w-3/4 relative min-h-[400px]"> {/* Attach ref and add min-height */}
                    {isLoading && (
                        <div className="absolute inset-0 bg-white bg-opacity-75 flex justify-center items-center z-10 rounded-lg">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-sky-500"></div>
                        </div>
                    )}
                    <div id="product-list" className={`flex flex-col gap-4 ${isLoading ? 'opacity-50' : ''}`}>
                        {!isLoading && products.length === 0 ? (
                            <p className="text-center text-gray-600 text-lg col-span-full">No available products found matching your criteria.</p>
                        ) : (
                            products.map(product => (
                                <ProductCard key={product._id} product={product} addToCart={addToCart} />
                            ))
                        )}
                    </div>

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="flex justify-center items-center space-x-4 mt-8">
                            <button
                                id="prev-page-btn"
                                className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                onClick={handlePrevPage}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </button>
                            <span id="page-info" className="text-lg font-semibold text-gray-700">
                                Page {currentPage} of {totalPages} (Total: {totalProducts})
                            </span>
                            <button
                                id="next-page-btn"
                                className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default ProductView;
