import React from 'react';

const ProductList = ({
    productsToDisplay,
    // totalPages, // Removed
    // currentProductListPage, // Removed
    // handlePrevPage, // Removed
    // handleNextPage, // Removed
    searchTerm,
    handleSearchChange,
    // selectedTherapyAreaFilter, // Removed
    // handleTherapyAreaFilterChange, // Removed
    selectedLetterFilter,
    handleLetterFilterChange,
    categories,
    handleCategoryCardClick,
    addToCart,
    filteredAndSearchedProductsCount
}) => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

    return (
        <section id="products" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Our Products</h2>
            <p className="text-center text-gray-700 text-lg mb-6">Explore our extensive range of medicines and healthcare products. Click "Add to Cart" to select items you wish to purchase.</p>
            {/* Search and Filter Bar */}
            <div className="mb-8 flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-4">
                <input
                    type="text"
                    id="product-search"
                    placeholder="Search products by name, description, unit, pack, company..."
                    className="w-full md:w-3/4 px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg"
                    value={searchTerm}
                    onChange={handleSearchChange}
                />
                {/* Therapy Area Select Removed */}
            </div>

            {/* Alphabet Filter Bar */}
            <div className="mb-8 flex flex-wrap justify-center items-center gap-2">
                {alphabet.map(letter => (
                    <button
                        key={letter}
                        type="button"
                        className={`px-3 py-1 border rounded-md text-sm font-medium transition-colors duration-150
                                    ${selectedLetterFilter === letter 
                                        ? 'bg-emerald-600 text-white border-emerald-700' 
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border-gray-300'}`}
                        onClick={() => handleLetterFilterChange(letter)}
                    >
                        {letter}
                    </button>
                ))}
                {selectedLetterFilter && (
                    <button type="button" className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-md text-sm font-medium" onClick={() => handleLetterFilterChange('')}>
                        Clear Letter
                    </button>
                )}
            </div>

            {/* Category Carousel */}
            <div className="relative mb-8">
                <div id="category-carousel-track" className="flex overflow-x-scroll no-scrollbar py-2 space-x-4">
                    {categories.map(cat => (
                        <button
                            key={cat.name}
                            type="button"
                            className="category-card flex-shrink-0 w-40 p-4 bg-emerald-100 rounded-lg shadow-md text-center hover:bg-emerald-200 transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            onClick={() => handleCategoryCardClick(cat.name)}
                        >
                            <i className={`${cat.icon} text-4xl text-emerald-700 mb-2`}></i>
                            <span className="font-semibold text-lg text-emerald-800">{cat.name}</span>
                        </button>
                    ))}
                </div>
                <button type="button" className="carousel-btn prev-btn absolute left-0 top-1/2 -translate-y-1/2 bg-gray-700 text-white p-2 rounded-full shadow-lg z-10 opacity-75 hover:opacity-100 transition-opacity focus:outline-none"
                    onClick={() => document.getElementById('category-carousel-track').scrollBy({ left: -200, behavior: 'smooth' })}>
                    <i className="fas fa-chevron-left"></i>
                </button>
                <button type="button" className="carousel-btn next-btn absolute right-0 top-1/2 -translate-y-1/2 bg-gray-700 text-white p-2 rounded-full shadow-lg z-10 opacity-75 hover:opacity-100 transition-opacity focus:outline-none"
                    onClick={() => document.getElementById('category-carousel-track').scrollBy({ left: 200, behavior: 'smooth' })}>
                    <i className="fas fa-chevron-right"></i>
                </button>
            </div>

            <div id="product-list" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {productsToDisplay.length === 0 ? (
                    <p className="text-center text-gray-600 text-lg col-span-full">No products found matching your criteria or currently available.</p>
                ) : (
                    productsToDisplay.map(product => (
                        <div key={product._id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl">
                            <img src={product.imageUrl || 'https://placehold.co/400x300/e0f2f7/007bff?text=Product'} alt={product.name} className="w-full h-40 object-cover rounded-md mb-4 shadow-sm" />
                            <h3 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h3>
                            <p className="text-gray-600 text-sm mb-1">Description: {product.description || product.Description || 'N/A'}</p>
                            <p className="text-gray-600 text-sm mb-1">Unit: {product.unit || 'N/A'}</p>
                            <p className="text-gray-600 text-sm mb-1">Pack: {product.pack || 'N/A'}</p>
                            <p className="text-gray-600 text-sm mb-1">Company: {product.company || 'N/A'}</p>
                            <p className="text-gray-600 text-sm mb-1">Category: {product.category || 'N/A'}</p>
                            {/* Therapy Area display removed from card */}
                            <p className="text-gray-600 text-sm mb-4">Availability: {product.price !== null && product.price !== undefined ? 'In Stock' : 'Out of Stock'}</p>
                            <div className="flex items-center justify-between w-full mt-auto">
                                <span className="text-2xl font-extrabold text-emerald-700">₹{product.price?.toFixed(2) || 'N/A'}</span>
                                <button
                                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-300 add-to-cart-btn shadow-md"
                                    onClick={() => addToCart(product)}
                                    disabled={product.price === null || product.price === undefined}
                                >
                                    <i className="fas fa-cart-plus mr-2"></i>Add to Cart
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            {/* Pagination controls are removed as all filtered products are displayed at once. */}
            {/* Optionally, display the total count of matching products */}
            {filteredAndSearchedProductsCount > 0 && productsToDisplay.length > 0 && (
                 <div className="mt-8 text-center text-lg font-semibold text-gray-700">
                    Displaying {productsToDisplay.length} product(s) matching your criteria.
                 </div>
            )}
        </section>
    );
};

export default ProductList;
