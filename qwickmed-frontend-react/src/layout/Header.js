// src/layout/Header.js
import React, { useState } from 'react';
import Logo from '../common/Logo';

const Header = ({ showPage, cartItemCount, isAuthenticated, isAdmin }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleNavLinkClick = (page) => {
        showPage(page);
        setIsMobileMenuOpen(false); // Close mobile menu after clicking a link
    };

    return (
        <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-sm border-b border-gray-100">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
                {/* Logo/Brand */}
                 <div className="cursor-pointer flex items-center gap-2 transform transition-transform hover:scale-105" onClick={() => handleNavLinkClick('landing')}>
                    <Logo iconSize="w-10 h-10" textSize="text-2xl" textColor="text-sky-700" />
                </div>


                {/* Mobile Menu Button (Hamburger) - Hidden as we use Bottom Nav */}
                <div className="md:hidden">
                    <button onClick={() => handleNavLinkClick('cart')} className="relative text-sky-700 hover:text-sky-900 transition-colors focus:outline-none">
                        <i className="fas fa-shopping-cart text-2xl"></i>
                        {cartItemCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center font-bold">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Desktop Navigation Links */}
                <nav className="hidden md:flex items-center space-x-8">
                    <button onClick={() => handleNavLinkClick('products')} className="text-slate-600 hover:text-sky-600 transition-colors font-medium">Products</button>
                    {isAdmin && (
                        <button onClick={() => handleNavLinkClick('admin-orders')} className="text-slate-600 hover:text-sky-600 transition-colors font-bold">Admin Panel</button>
                    )}
                    <button onClick={() => handleNavLinkClick('upload-prescription')} className="text-slate-600 hover:text-sky-600 transition-colors font-medium">Prescriptions</button>
                    <button onClick={() => handleNavLinkClick('orders')} className="text-slate-600 hover:text-sky-600 transition-colors font-medium">Orders</button>
                    
                    {/* Divider */}
                    <div className="h-6 w-px bg-gray-200"></div>
                    
                    <button onClick={() => handleNavLinkClick('cart')} className="relative text-slate-600 hover:text-sky-600 transition-colors p-2">
                        <i className="fas fa-shopping-cart text-xl"></i>
                        {cartItemCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full h-5 w-5 flex items-center justify-center font-bold ring-2 ring-white shadow-sm">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                    
                    {isAuthenticated ? (
                        <button onClick={() => handleNavLinkClick('logout')} className="bg-slate-100 text-slate-700 px-5 py-2.5 rounded-full hover:bg-slate-200 transition-colors font-medium text-sm">Logout</button>
                    ) : (
                        <button onClick={() => handleNavLinkClick('login')} className="bg-sky-600 text-white px-6 py-2.5 rounded-full hover:bg-sky-700 transition-all font-medium text-sm shadow-md shadow-sky-600/20">Sign In</button>
                    )}
                </nav>
            </div>

            {/* Mobile Menu (conditionally rendered) */}
            {/* The mobile menu now slides from the left */}
            <nav className={`fixed top-0 ${isMobileMenuOpen ? 'left-0' : '-left-full'} w-64 h-full bg-emerald-600 text-white p-4 shadow-lg z-50 transition-all duration-300 ease-in-out md:hidden`}>
                <ul className="flex flex-col space-y-4 pt-16"> {/* Added pt-16 to push content below the header */}
                    {/* Close button for mobile menu */}
                    <li className="absolute top-4 right-4">
                        <button onClick={toggleMobileMenu} className="text-white text-2xl focus:outline-none">
                            <i className="fas fa-times"></i> {/* Font Awesome X icon */}
                        </button>
                    </li>

                        <li><button onClick={() => handleNavLinkClick('products')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors">Products</button></li>
                        {isAdmin && (
                            <li><button onClick={() => handleNavLinkClick('admin-orders')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors font-bold">Admin Panel</button></li>
                        )}
                        <li><button onClick={() => handleNavLinkClick('upload-prescription')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors">Upload Prescription</button></li>
                        <li><button onClick={() => handleNavLinkClick('orders')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors">My Orders</button></li>
                        <li><button onClick={() => handleNavLinkClick('track-order')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors">Track Order</button></li>
                        <li><button onClick={() => handleNavLinkClick('cart')} className="block w-full text-left py-2 px-3 hover:bg-emerald-500 rounded-md transition-colors">Cart ({cartItemCount})</button></li>
                        <li>
                            {isAuthenticated ? (
                                <button onClick={() => handleNavLinkClick('logout')} className="block w-full text-left py-2 px-3 bg-emerald-600 rounded-md hover:bg-emerald-700 transition-colors">Logout</button>
                            ) : (
                                <button onClick={() => handleNavLinkClick('login')} className="block w-full text-left py-2 px-3 bg-emerald-600 rounded-md hover:bg-emerald-700 transition-colors">Login/Register</button>
                            )}
                        </li>
                    </ul>
                </nav>
          
            {/* Overlay for when mobile menu is open */}
            {isMobileMenuOpen && (
                <div onClick={toggleMobileMenu} className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"></div>
            )}
        </header>
    );
};

export default Header;