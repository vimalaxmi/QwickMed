// src/App.js (Refactored - No Featured Products)
import React, { useState, useEffect, useCallback } from 'react';

// Import shared API utility
import { callApi } from './api/api';

import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from './firebase';

// Import Layout Components
import Header from './layout/Header';
import Footer from './layout/Footer';
import BottomNav from './components/BottomNav';


// Import Common Components
import MessageBox from './common/MessageBox';

// Import Feature View Components
import ProductView from './products/ProductView';
import ProductDetailsView from './products/ProductDetailsView';
import CartView from './cart/CartView';
import LoginRegisterView from './auth/LoginRegisterView';
import UploadPrescriptionView from './prescriptions/UploadPrescriptionView';
import OrdersView from './orders/OrdersView';
import TrackOrderView from './orders/TrackOrderView';
import LandingPageView from './LandingPageView'; //
import AdminView from './admin/AdminView'; // Updated import

// Import Legal/Content Views
import HelpCenterView from './legal/HelpCenterView';
import PrivacyPolicyView from './legal/PrivacyPolicyView';
import TermsConditionsView from './legal/TermsConditionsView';
import ReturnPolicyView from './legal/ReturnPolicyView';


const App = () => {
    const [activePage, setActivePage] = useState('landing');
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authError, setAuthError] = useState(''); // For LoginRegisterView
    const [otpStep, setOtpStep] = useState(false);
    const [confirmationResult, setConfirmationResult] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false); // Add isAdmin state
    const [currentUserId, setCurrentUserId] = useState(null);
    const [currentUserMobile, setCurrentUserMobile] = useState(null); // New state for user mobile
    const [currentUserName, setCurrentUserName] = useState(null); // New state for user name
    const [cart, setCart] = useState([]);
    const [message, setMessage] = useState(''); // For global message box
    const [messageType, setMessageType] = useState('info'); // For global message box type

    // Global state for products data
    const [products, setProducts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTherapyAreaFilter, setSelectedTherapyAreaFilter] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Add loading state

    // Removed state for featuredProducts, as it's no longer needed.

    // Check for token on initial load and handle hash-based deep linking
    useEffect(() => {
        const token = localStorage.getItem('userToken');
        const userInfo = localStorage.getItem('userInfo');

        if (token && userInfo) {
            try {
                const user = JSON.parse(userInfo);
                setIsAuthenticated(true);
                setCurrentUserId(user._id);
                setIsAdmin(user.isAdmin || false);
                setCurrentUserMobile(user.mobile || null);
                setCurrentUserName(user.name || null);

                // Handle deep link to admin if hash is #admin and user is actually an admin
                if (window.location.hash === '#admin' && user.isAdmin) {
                    setActivePage('admin-orders');
                }
            } catch (e) {
                console.error("Failed to parse user info", e);
                localStorage.removeItem('userToken');
                localStorage.removeItem('userInfo');
            }
        }

        const handleHashChange = () => {
            const hash = window.location.hash;
            if (hash.startsWith('#product/')) {
                const productId = hash.replace('#product/', '');
                setSelectedProductId(productId);
                setActivePage('product-details');
            } else if (hash === '' && activePage === 'product-details') {
                // If user goes back to a page without a hash
                setActivePage('landing');
            }
        };

        // Check hash on initial load
        handleHashChange();

        // Listen for hash changes (e.g. user clicks back/forward button)
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    // Function to handle navigation and set active page
    const showPage = (pageId, options = {}) => {
        // Handle special navigation cases like logout
        if (pageId === 'logout') {
            handleLogout();
            return;
        }

        // When navigating to the products page, check if we should clear filters
        if (pageId === 'products' && !options.keepFilters) {
            setSearchTerm('');
            setSelectedTherapyAreaFilter('');
            setCurrentPage(1); // Also reset to the first page
        }
        setActivePage(pageId);
        setMessage(''); // Clear message on page change
    };

    const handleLogout = () => {
        localStorage.removeItem('userToken'); // Clear the token from storage
        localStorage.removeItem('userInfo'); // Clear user info from storage
        setIsAuthenticated(false);
        setIsAdmin(false);
        setCurrentUserId(null);
        setCurrentUserMobile(null);
        setCurrentUserName(null);
        setCart([]); // Clear the cart on logout
        showMessage('You have been logged out.', 'success');
        setActivePage('login'); // Redirect to login page
    };

    const handleSendOtp = async (mobile) => {
        setAuthError('');

        // Bulletproof Recaptcha: Create a brand new DOM element every time
        const containerId = 'recaptcha-container-' + Date.now();
        const recaptchaDiv = document.createElement('div');
        recaptchaDiv.id = containerId;
        document.body.appendChild(recaptchaDiv);

        try {
            const tempVerifier = new RecaptchaVerifier(auth, containerId, {
                size: 'invisible'
            });

            const confirmation = await signInWithPhoneNumber(auth, mobile, tempVerifier);
            setConfirmationResult(confirmation);
            setOtpStep(true);
            showMessage('OTP sent successfully.', 'success');

            // Clean up the DOM node after success
            setTimeout(() => {
                try { tempVerifier.clear(); } catch (e) { }
                recaptchaDiv.remove();
            }, 2000);

        } catch (error) {
            console.error('Error sending OTP:', error);
            setAuthError(error.message || 'Failed to send OTP. Make sure to include country code (+91).');
            // Clean up the DOM node on failure
            recaptchaDiv.remove();
        }
    };

    const handleVerifyOtp = async (otpCode) => {
        setAuthError('');
        try {
            const result = await confirmationResult.confirm(otpCode);
            const user = result.user;

            // Get Firebase ID token
            const idToken = await user.getIdToken();

            // Send to our backend to get standard JWT and user details
            const response = await callApi('/users/firebase-login', 'POST', { idToken });

            if (response.token && response.user) {
                localStorage.setItem('userToken', response.token);
                localStorage.setItem('userInfo', JSON.stringify(response.user));

                setIsAuthenticated(true);
                setCurrentUserId(response.user._id);
                setIsAdmin(response.user.isAdmin || false);
                setCurrentUserMobile(response.user.mobile || null);
                setCurrentUserName(response.user.name || null);
                showMessage(response.message || 'Login successful!', 'success');

                setOtpStep(false);
                setConfirmationResult(null);

                if (response.user.isAdmin) {
                    showPage('admin-orders');
                } else {
                    showPage('products');
                }
            } else {
                setAuthError(response.message || 'Failed to login via backend.');
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            setAuthError(error.message || 'Invalid OTP or server error.');
        }
    };

    // Global function to show messages
    const showMessage = useCallback((msg, type = 'info') => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => setMessage(''), 5000); // Clear message after 5 seconds
    }, []);

    // Callback for adding to cart, passed down to ProductView
    const addToCart = useCallback((productToAdd) => {
        const name = productToAdd.productName || productToAdd.Product || productToAdd.name;
        const price = productToAdd.mrp || productToAdd.MRP || productToAdd.price;
        const imageUrl = productToAdd.imageUrl || productToAdd.image || "https://placehold.co/400x300/e0f2f7/007bff?text=Product";

        const cartItem = {
            productId: productToAdd._id,
            name: name,
            price: price,
            quantity: 1,
            imageUrl: imageUrl
        };

        if (cartItem.price === null || cartItem.price === undefined) {
            console.error("Attempted to add product without MRP to cart:", productToAdd);
            showMessage('This product does not have a defined price and cannot be added to the cart.', 'error');
            return;
        }

        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.productId === cartItem.productId);
            if (existingItem) {
                return prevCart.map(item =>
                    item.productId === cartItem.productId ? { ...item, quantity: item.quantity + 1 } : item
                );
            } else {
                return [...prevCart, cartItem];
            }
        });
        showMessage(`${cartItem.name} added to cart!`, 'success');
    }, [showMessage]);

    // Fetch products from backend with search, filter, and pagination parameters
    // Simplified: no 'isFeatured' parameter needed anymore
    const fetchProducts = useCallback(async () => {
        setIsLoading(true); // Set loading to true before fetching
        try {
            let queryParams = new URLSearchParams();
            if (searchTerm) {
                queryParams.append('search', searchTerm);
            }
            if (selectedTherapyAreaFilter) {
                queryParams.append('category', selectedTherapyAreaFilter);
            }

            // If no search and no specific category, fetch random items for discovery
            if (!searchTerm && !selectedTherapyAreaFilter) {
                queryParams.append('random', 'true');
            }

            queryParams.append('page', currentPage);

            const url = `/v2/products?${queryParams.toString()}`;
            const { products: fetchedProducts, currentPage: backendCurrentPage, totalPages: backendTotalPages, totalProducts: backendTotalProducts } = await callApi(url, 'GET');

            if (fetchedProducts && Array.isArray(fetchedProducts)) {
                setProducts(fetchedProducts);
                setCurrentPage(backendCurrentPage);
                setTotalPages(backendTotalPages);
                setTotalProducts(backendTotalProducts);
                console.log("Products successfully loaded from backend with search/filter.");
            } else {
                setProducts([]);
                setTotalProducts(0);
                setTotalPages(0);
                console.warn("Received unexpected data structure for products:", fetchedProducts);
                showMessage('Failed to load products or received unexpected data.', 'error');
            }
        } catch (error) {
            setProducts([]);
            setTotalProducts(0);
            setTotalPages(0);
            showMessage(error.message || 'Error connecting to the product server.', 'error');
        } finally {
            setIsLoading(false); // Set loading to false after fetch is complete
        }
    }, [searchTerm, selectedTherapyAreaFilter, currentPage, showMessage]);


    // Trigger fetch for regular products when search term, filter, or page changes
    useEffect(() => {
        fetchProducts(); // Always fetch regular products
    }, [fetchProducts]);

    // Removed useEffect for fetching featured products

    return (
        <div className="min-h-screen flex flex-col bg-blue-50">
            <div id="recaptcha-container"></div>
            <Header
                showPage={showPage}
                cartItemCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
                isAuthenticated={isAuthenticated}
                isAdmin={isAdmin}
            />

            <MessageBox message={message} type={messageType} onClose={() => setMessage('')} />

            <main className="flex-grow container mx-auto mt-8 mb-12">
                {activePage === 'login' &&
                    <LoginRegisterView
                        handleSendOtp={handleSendOtp}
                        handleVerifyOtp={handleVerifyOtp}
                        otpStep={otpStep}
                        authError={authError}
                        clearAuthError={() => setAuthError('')}
                    />
                }
                {activePage === 'landing' &&
                    <LandingPageView
                        showPage={showPage}
                        products={products}
                        addToCart={addToCart}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        setSelectedTherapyAreaFilter={setSelectedTherapyAreaFilter}
                    />
                }
                {activePage === 'products' && (
                    <ProductView
                        products={products}
                        isLoading={isLoading}
                        // No longer passing featuredProducts prop
                        currentPage={currentPage}
                        totalProducts={totalProducts}
                        totalPages={totalPages}
                        searchTerm={searchTerm}
                        selectedTherapyAreaFilter={selectedTherapyAreaFilter}
                        setCurrentPage={setCurrentPage}
                        setSearchTerm={setSearchTerm}
                        setSelectedTherapyAreaFilter={setSelectedTherapyAreaFilter}
                        addToCart={addToCart}
                    />
                )}
                {activePage === 'product-details' && (
                    <ProductDetailsView
                        productId={selectedProductId}
                        addToCart={addToCart}
                        showMessage={showMessage}
                    />
                )}
                {activePage === 'cart' &&
                    <CartView
                        cart={cart}
                        setCart={setCart}
                        isAuthenticated={isAuthenticated}
                        currentUserId={currentUserId}
                        showPage={showPage}
                        showMessage={showMessage}
                    />
                }
                {activePage === 'upload-prescription' &&
                    <UploadPrescriptionView
                        isAuthenticated={isAuthenticated}
                        showPage={showPage}
                        showMessage={showMessage}
                    />
                }
                {activePage === 'orders' &&
                    <OrdersView
                        isAuthenticated={isAuthenticated}
                        showMessage={showMessage}
                    />
                }
                {activePage === 'track-order' &&
                    <TrackOrderView
                        showMessage={showMessage}
                    />
                }
                {activePage === 'admin-orders' &&
                    <AdminView
                        isAuthenticated={isAuthenticated}
                        showMessage={showMessage}
                    />
                }
                {activePage === 'help-center' && <HelpCenterView />}
                {activePage === 'privacy-policy' && <PrivacyPolicyView />}
                {activePage === 'terms-conditions' && <TermsConditionsView />}
                {activePage === 'return-policy' && <ReturnPolicyView />}
            </main>

            <Footer showPage={showPage} />

            <BottomNav
                showPage={showPage}
                activePage={activePage}
                isAuthenticated={isAuthenticated}
            />
        </div>
    );
}

export default App;
