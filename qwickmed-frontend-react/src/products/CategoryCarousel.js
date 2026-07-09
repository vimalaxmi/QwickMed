import React from 'react';

const categories = [
    { name: 'Medicines', image: 'https://images.pexels.com/photos/3652103/pexels-photo-3652103.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Personal Care', image: 'https://images.pexels.com/photos/3762466/pexels-photo-3762466.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Baby Care', image: 'https://images.pexels.com/photos/3845492/pexels-photo-3845492.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Health Devices', image: 'https://images.pexels.com/photos/3825368/pexels-photo-3825368.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Vitamins', image: 'https://images.pexels.com/photos/593451/pexels-photo-593451.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Ayurvedic', image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=300&h=300&auto=format&fit=crop' },
    { name: 'Skin Care', image: 'https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' },
    { name: 'Wellness', image: 'https://images.pexels.com/photos/3759657/pexels-photo-3759657.jpeg?auto=compress&cs=tinysrgb&h=200&w=200' }
];

const CategoryCarousel = ({ onCategoryClick }) => {
    return (
        <div className="mb-16">
            <h3 className="text-2xl font-bold text-gray-800 mb-8 border-b pb-2">Shop by Category</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 md:gap-4">
                {categories.map((category, index) => (
                    <div
                        key={index}
                        onClick={() => onCategoryClick(category.name)}
                        className="cursor-pointer group flex flex-col items-center bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-sky-500"
                    >
                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-lg overflow-hidden mb-3 bg-sky-50 flex items-center justify-center">
                            <img
                                src={category.image}
                                alt={category.name}
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                                onError={(e) => {
                                    e.target.onerror = null; 
                                    e.target.src = `https://placehold.co/200x200/0ea5e9/ffffff?text=${category.name.split(' ')[0]}`;
                                }}
                            />
                        </div>
                        <span className="text-xs md:text-sm font-bold text-gray-700 group-hover:text-sky-600 text-center leading-tight">
                            {category.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoryCarousel;