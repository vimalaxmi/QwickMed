// JavaScript for MedBuy Frontend

(function () { // IIFE to create a private scope

    // --- Global State & Configuration ---
    let isAuthenticated = false;
    let userToken = localStorage.getItem('userToken');
    let cart = [];
    let products = [];
    let currentPage = 1;
    const productsPerPage = 20;
    let totalPages = 0;
    let searchTerm = '';
    let selectedCategoryFilter = '';
    let currentOrderIdForPayment = null;
    let currentOrderTotalForPayment = null;

    if (userToken) {
        isAuthenticated = true;
    }

    // --- Firebase Configuration & State ---
    // This is now only used for secondary tasks like logout, not for OTP.
    const firebaseConfig = {
        apiKey: "AIzaSyD4bULRoOHU7V6wjBHVFpxpv1febi5ii90",
        authDomain: "pharma-retail-online.firebaseapp.com",
        projectId: "pharma-retail-online",
        storageBucket: "pharma-retail-online.firebasestorage.app",
        messagingSenderId: "716030652505",
        appId: "1:716030652505:web:81c1fa5f21dafd977c0148"
    };

    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();

    // --- API Configuration ---
    const API_BASE_URL = 'http://localhost:5000/api'; // Adjust if your backend is elsewhere

    // --- Helper for API calls ---
    async function callApi(endpoint, method = 'GET', data = null) {
        const headers = { 'Content-Type': 'application/json' };
        if (userToken) {
            headers['Authorization'] = `Bearer ${userToken}`;
        }

        try {
            const response = await fetch(API_BASE_URL + endpoint, {
                method,
                headers,
                body: data ? JSON.stringify(data) : null,
            });

            const responseData = await response.json();
            if (!response.ok) {
                throw new Error(responseData.message || `HTTP error! status: ${response.status}`);
            }
            return responseData;
        } catch (error) {
            console.error(`[API Call] Failed for ${endpoint}:`, error);
            throw error;
        }
    }

    // --- DOM Element References ---
    const pages = document.querySelectorAll('.page');
    const navLinks = document.querySelectorAll('.nav-link');
    const productList = document.getElementById('product-list');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalSpan = document.getElementById('cart-total');
    const cartItemCountSpan = document.getElementById('cart-item-count');
    const checkoutButton = document.getElementById('checkout-button');
    const authMessage = document.getElementById('auth-message');
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');

    // Firebase Auth Elements
    const phoneAuthForm = document.getElementById('phone-auth-form');
    const otpVerifyForm = document.getElementById('otp-verify-form');

    // --- Navigation Logic ---
    function showPage(pageId) {
        pages.forEach(page => {
            if (page.id === pageId) {
                page.classList.remove('hidden');
                page.classList.add('active');
            } else {
                page.classList.add('hidden');
                page.classList.remove('active');
            }
        });
        window.scrollTo(0, 0);
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetPage = e.target.getAttribute('href').substring(1); // Remove #
            showPage(targetPage);

            // Refresh data based on page
            if (targetPage === 'products') fetchProducts();
            if (targetPage === 'cart') renderCart();
            if (targetPage === 'orders') fetchOrders();
        });
    });

    // --- Authentication Logic ---
    function updateAuthUI() {
        if (isAuthenticated) {
            loginBtn.classList.add('hidden');
            logoutBtn.classList.remove('hidden');
        } else {
            loginBtn.classList.remove('hidden');
            logoutBtn.classList.add('hidden');
        }
    }

    function displayAuthMessage(message, type) {
        authMessage.textContent = message;
        authMessage.className = type === 'error' ? 'text-red-500 text-center mt-4' : 'text-green-500 text-center mt-4';
        authMessage.classList.remove('hidden');
    }

    if (phoneAuthForm) {
        phoneAuthForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const phoneNumber = document.getElementById('phone-number').value;

            try {
                const response = await callApi('/users/login', 'POST', { phoneNumber });
                displayAuthMessage(response.message, 'success');
                phoneAuthForm.classList.add('hidden');
                otpVerifyForm.classList.remove('hidden');
                // Store phone number for verification step if needed
                localStorage.setItem('authPhone', phoneNumber);
            } catch (error) {
                displayAuthMessage(error.message, 'error');
            }
        });
    }

    if (otpVerifyForm) {
        otpVerifyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const otp = document.getElementById('otp-code').value;
            const phoneNumber = localStorage.getItem('authPhone');

            try {
                const response = await callApi('/users/verify-otp', 'POST', { phoneNumber, otp });
                userToken = response.token;
                localStorage.setItem('userToken', userToken);
                isAuthenticated = true;
                updateAuthUI();
                displayAuthMessage('Login Successful!', 'success');
                setTimeout(() => {
                    showPage('products');
                    fetchProducts();
                }, 1500);
            } catch (error) {
                displayAuthMessage(error.message, 'error');
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            isAuthenticated = false;
            userToken = null;
            localStorage.removeItem('userToken');
            localStorage.removeItem('authPhone');
            updateAuthUI();
            cart = [];
            updateCartCount();
            showPage('home');
            alert('Logged out successfully.');
        });
    }

    // Initial UI Update
    updateAuthUI();

    // --- Product Logic ---
    async function fetchProducts() {
        try {
            console.log("Fetching products...");
            const data = await callApi('/products');
            // API returns { products: [...], ... } or just [...] depending on implementation
            // Based on previous response: { products: [...] }
            products = data.products || data;
            renderProducts();
        } catch (error) {
            console.error("Failed to fetch products:", error);
            productList.innerHTML = '<p class="text-center text-red-500 col-span-full">Failed to load products. Please try again later.</p>';
        }
    }

    function renderProducts() {
        productList.innerHTML = '';

        if (products.length === 0) {
            productList.innerHTML = '<p class="text-center text-gray-500 col-span-full">No products found.</p>';
            return;
        }

        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col';

            // Use a placeholder image if imageUrl is missing or broken
            const imageUrl = product.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image';

            productCard.innerHTML = `
                <div class="h-48 overflow-hidden relative">
                    <img src="${imageUrl}" alt="${product.Product}" class="w-full h-full object-cover transform hover:scale-110 transition-transform duration-500">
                    <div class="absolute top-2 right-2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        ${product.Category || 'Medicine'}
                    </div>
                </div>
                <div class="p-4 flex-grow flex flex-col">
                    <h3 class="text-xl font-bold text-gray-800 mb-1">${product.Product}</h3>
                    <p class="text-sm text-gray-500 mb-2">${product.Company || 'Generic'}</p>
                    <p class="text-gray-600 text-sm mb-4 line-clamp-2">${product.description || 'No description available.'}</p>
                    
                    <div class="mt-auto flex justify-between items-center">
                        <span class="text-2xl font-bold text-teal-600">₹${product.MRP}</span>
                        <button class="add-to-cart-btn bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300" data-id="${product._id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `;
            productList.appendChild(productCard);
        });

        // Add event listeners to "Add to Cart" buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = e.target.dataset.id;
                addToCart(productId);
            });
        });
    }

    // --- Cart Logic ---
    function addToCart(productId) {
        if (!isAuthenticated) {
            alert('Please login to add items to cart.');
            showPage('login');
            return;
        }

        const product = products.find(p => p._id === productId);
        if (!product) return;

        const existingItem = cart.find(item => item.product._id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ product: product, quantity: 1 });
        }

        updateCartCount();
        alert(`${product.Product} added to cart!`);
    }

    function updateCartCount() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartItemCountSpan) cartItemCountSpan.textContent = count;
    }

    function renderCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-center text-gray-500 text-lg">Your cart is empty.</p>';
            cartTotalSpan.textContent = '₹0.00';
            checkoutButton.disabled = true;
            return;
        }

        cart.forEach(item => {
            const itemTotal = item.product.MRP * item.quantity;
            total += itemTotal;

            const cartItem = document.createElement('div');
            cartItem.className = 'flex flex-col md:flex-row items-center justify-between bg-gray-50 p-4 rounded-lg shadow-sm border border-gray-200';

            cartItem.innerHTML = `
                <div class="flex items-center space-x-4 mb-4 md:mb-0">
                    <img src="${item.product.imageUrl || 'https://via.placeholder.com/100'}" alt="${item.product.Product}" class="w-16 h-16 object-cover rounded-md">
                    <div>
                        <h4 class="text-lg font-bold text-gray-800">${item.product.Product}</h4>
                        <p class="text-sm text-gray-500">Unit Price: ₹${item.product.MRP}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-6">
                    <div class="flex items-center space-x-2">
                        <button class="decrease-qty-btn bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded" data-id="${item.product._id}">-</button>
                        <span class="text-lg font-semibold w-8 text-center">${item.quantity}</span>
                        <button class="increase-qty-btn bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded" data-id="${item.product._id}">+</button>
                    </div>
                    <span class="text-xl font-bold text-teal-600 w-24 text-right">₹${itemTotal.toFixed(2)}</span>
                    <button class="remove-item-btn text-red-500 hover:text-red-700 transition-colors" data-id="${item.product._id}">
                        <i class="fas fa-trash-alt text-xl"></i>
                    </button>
                </div>
            `;
            cartItemsContainer.appendChild(cartItem);
        });

        cartTotalSpan.textContent = `₹${total.toFixed(2)}`;
        checkoutButton.disabled = false;

        // Add event listeners for cart controls
        document.querySelectorAll('.decrease-qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                updateCartItemQuantity(e.target.dataset.id, -1);
            });
        });

        document.querySelectorAll('.increase-qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                updateCartItemQuantity(e.target.dataset.id, 1);
            });
        });

        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.closest('button').dataset.id;
                removeFromCart(id);
            });
        });
    }

    function updateCartItemQuantity(productId, change) {
        const item = cart.find(i => i.product._id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(productId);
            } else {
                renderCart();
                updateCartCount();
            }
        }
    }

    function removeFromCart(productId) {
        cart = cart.filter(i => i.product._id !== productId);
        renderCart();
        updateCartCount();
    }

    // --- Checkout & Payment Logic ---
    checkoutButton.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.product.MRP * item.quantity), 0);
        currentOrderTotalForPayment = total;

        const tempOrderId = 'ORD-' + Date.now();
        document.getElementById('payment-order-id').textContent = tempOrderId;
        document.getElementById('payment-total').textContent = `₹${total.toFixed(2)}`;

        showPage('payment');
    });

    const paymentForm = document.getElementById('payment-form');
    paymentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
        const confirmBtn = document.getElementById('confirm-payment-button');
        const paymentMessage = document.getElementById('payment-message');

        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Processing...';

        try {
            const orderData = {
                items: cart.map(item => ({
                    product: item.product._id,
                    quantity: item.quantity,
                    price: item.product.MRP
                })),
                totalAmount: currentOrderTotalForPayment,
                paymentMethod: paymentMethod,
                shippingAddress: "123 Main St, Mumbai"
            };

            await callApi('/orders', 'POST', orderData);

            paymentMessage.textContent = 'Payment Successful! Order Placed.';
            paymentMessage.className = 'mt-4 text-center font-semibold text-green-600';
            paymentMessage.classList.remove('hidden');

            cart = [];
            updateCartCount();

            setTimeout(() => {
                showPage('orders');
                fetchOrders();
                confirmBtn.disabled = false;
                confirmBtn.textContent = 'Confirm Payment';
                paymentMessage.classList.add('hidden');
                paymentForm.reset();
            }, 2000);

        } catch (error) {
            console.error("Payment failed:", error);
            paymentMessage.textContent = 'Payment Failed. Please try again.';
            paymentMessage.className = 'mt-4 text-center font-semibold text-red-600';
            paymentMessage.classList.remove('hidden');
            confirmBtn.disabled = false;
            confirmBtn.textContent = 'Confirm Payment';
        }
    });

    // --- Order History & Tracking ---
    async function fetchOrders() {
        const orderListContainer = document.getElementById('order-list');
        if (!isAuthenticated) {
            orderListContainer.innerHTML = '<p class="text-center text-red-500">Please login to view your orders.</p>';
            return;
        }

        try {
            const orders = await callApi('/orders');
            orderListContainer.innerHTML = '';

            if (orders.length === 0) {
                orderListContainer.innerHTML = '<p class="text-center text-gray-600 text-lg">You have no past orders.</p>';
                return;
            }

            orders.forEach(order => {
                const date = new Date(order.createdAt).toLocaleDateString();
                const orderCard = document.createElement('div');
                orderCard.className = 'bg-gray-50 p-6 rounded-lg border border-gray-200 shadow-sm';

                orderCard.innerHTML = `
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <p class="font-bold text-lg text-teal-800">Order ID: ${order._id}</p>
                            <p class="text-sm text-gray-500">Date: ${date}</p>
                        </div>
                        <span class="px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(order.status)}">
                            ${order.status}
                        </span>
                    </div>
                    <div class="border-t border-gray-200 pt-4">
                        <p class="font-semibold mb-2">Items:</p>
                        <ul class="list-disc list-inside text-gray-700 text-sm mb-4">
                            ${order.items.map(item => `<li>${item.product ? item.product.Product : 'Unknown Product'} (x${item.quantity})</li>`).join('')}
                        </ul>
                        <p class="text-xl font-bold text-right text-emerald-700">Total: ₹${order.totalAmount}</p>
                    </div>
                `;
                orderListContainer.appendChild(orderCard);
            });

        } catch (error) {
            console.error("Failed to fetch orders:", error);
            orderListContainer.innerHTML = '<p class="text-center text-red-500">Failed to load orders.</p>';
        }
    }

    function getStatusColor(status) {
        switch (status.toLowerCase()) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'shipped': return 'bg-indigo-100 text-indigo-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    }

    // Track Order Form
    const trackOrderForm = document.getElementById('track-order-form');
    trackOrderForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const orderId = document.getElementById('order-id').value.trim();
        const resultDiv = document.getElementById('tracking-result');
        const messageDiv = document.getElementById('track-message');

        if (!orderId) return;

        try {
            const order = await callApi(`/orders/${orderId}`);

            document.getElementById('track-order-id').textContent = order._id;
            document.getElementById('track-order-status').textContent = order.status;
            document.getElementById('track-order-delivery').textContent = "3-5 Business Days"; // Mock delivery time

            resultDiv.classList.remove('hidden');
            messageDiv.classList.add('hidden');

        } catch (error) {
            console.error("Tracking failed:", error);
            resultDiv.classList.add('hidden');
            messageDiv.textContent = 'Order not found. Please check the ID.';
            messageDiv.classList.remove('hidden');
        }
    });

})(); // End of IIFE