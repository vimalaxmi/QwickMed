// src/cart/CartView.js
import React from 'react';
import CartItem from './CartItem';
import { callApi } from '../api/api'; // Import callApi

const CartView = ({ cart, setCart, isAuthenticated, currentUserId, showPage, setOrderForPayment }) => {
    const [checkoutMessage, setCheckoutMessage] = React.useState('');

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const updateCartQuantity = React.useCallback((productId, action) => {
        setCart(prevCart => {
            const updatedCart = prevCart.map(item => {
                if (item.productId === productId) {
                    return {
                        ...item,
                        quantity: action === 'increase' ? item.quantity + 1 : item.quantity - 1
                    };
                }
                return item;
            }).filter(item => item.quantity > 0);
            return updatedCart;
        });
    }, [setCart]);

    const removeFromCart = React.useCallback((productId) => {
        setCart(prevCart => prevCart.filter(item => item.productId !== productId));
    }, [setCart]);

    const handleCheckout = async () => {
        if (cart.length === 0) {
            setCheckoutMessage('Your cart is empty. Add items before checking out.');
            return;
        }
        if (!isAuthenticated) {
            setCheckoutMessage('Please log in to proceed with your order.');
            setTimeout(() => showPage('login'), 3000);
            return;
        }

        const orderData = {
            total: parseFloat(cartTotal.toFixed(2)),
            items: cart.map(item => ({
                productId: item.productId,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            userId: currentUserId,
        };

        try {
            const response = await callApi('/orders', 'POST', orderData);
            if (response.success) {
                setCart([]); // Clear cart
                setOrderForPayment({ orderId: response.order.orderId, total: response.order.total }); // Set order details for payment
                setCheckoutMessage(`Order created! Proceed to payment for Order ID: ${response.order.orderId}.`);
                setTimeout(() => showPage('payment'), 1000); // Redirect after message
            } else {
                setCheckoutMessage(response.message || 'Failed to place order. Please try again.');
            }
        } catch (error) {
            console.error('Error during checkout:', error);
            setCheckoutMessage('An error occurred during checkout. Please try again later.');
        }
    };

    return (
        <section id="cart" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-sky-700 mb-8">Your Shopping Cart</h2>
            <p className="text-center text-gray-700 text-lg mb-6">Review your selected items. Adjust quantities or remove items before proceeding to checkout.</p>
            <div id="cart-items" className="space-y-6">
                {cart.length === 0 ? (
                    <p className="text-center text-gray-600 text-lg">Your cart is empty.</p>
                ) : (
                    cart.map(item => (
                        <CartItem key={item.productId} item={item} updateQuantity={updateCartQuantity} removeFromCart={removeFromCart} />
                    ))
                )}
            </div>
            <div id="cart-summary" className="mt-8 pt-6 border-t border-gray-200 flex justify-between items-center text-3xl font-bold text-sky-800">
                <span>Total:</span>
                <span id="cart-total">₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="mt-8 flex justify-end">
                <button
                    id="checkout-button"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleCheckout}
                    disabled={cart.length === 0}
                >
                    Proceed to Checkout
                </button>
            </div>
            {checkoutMessage && (
                <div className={`mt-4 text-center font-semibold ${checkoutMessage.includes('successful') ? 'text-green-600' : 'text-red-600'}`}>
                    {checkoutMessage}
                </div>
            )}
        </section>
    );
};

export default CartView;
