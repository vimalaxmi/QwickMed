import React from 'react';
// import { useMessage } from './contexts/MessageContext'; // Import if CartView needs to show its own messages

const CartView = ({ cart, updateCartQuantity, removeFromCart, cartTotal, handleCheckout }) => {
    // const { showMessage } = useMessage(); // Example: showMessage('Item action complete', 'success');

    // Messages related to checkout are handled by App.js using the global MessageContext.
    // authMessage, setAuthMessage, and MessageBox props are removed.
    return (
        <section id="cart" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Your Shopping Cart</h2>
            {cart.length === 0 ? (
                <p className="text-center text-gray-600 text-lg">Your cart is currently empty. Add some products to get started!</p>
            ) : (
                <div className="space-y-6">
                    {cart.map(item => (
                        <div key={item.productId} className="flex flex-col md:flex-row items-center justify-between p-4 border rounded-lg shadow-sm bg-gray-50">
                            <div className="flex items-center mb-4 md:mb-0">
                                <img src={item.imageUrl || 'https://placehold.co/100x100/e0f2f7/007bff?text=Item'} alt={item.name} className="w-20 h-20 object-cover rounded-md mr-4" />
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-800">{item.name}</h3>
                                    <p className="text-gray-600">Price: ₹{item.price?.toFixed(2)}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center border rounded-md">
                                    <button onClick={() => updateCartQuantity(item.productId, 'decrease')} className="px-3 py-1 text-lg font-semibold text-teal-600 hover:bg-teal-100 rounded-l-md">-</button>
                                    <span className="px-4 py-1 text-lg">{item.quantity}</span>
                                    <button onClick={() => updateCartQuantity(item.productId, 'increase')} className="px-3 py-1 text-lg font-semibold text-teal-600 hover:bg-teal-100 rounded-r-md">+</button>
                                </div>
                                <p className="text-lg font-semibold text-gray-800">Subtotal: ₹{(item.price * item.quantity).toFixed(2)}</p>
                                <button onClick={() => removeFromCart(item.productId)} className="text-red-500 hover:text-red-700 transition-colors">
                                    <i className="fas fa-trash-alt text-xl"></i>
                                </button>
                            </div>
                        </div>
                    ))}
                    <div className="text-right mt-8">
                        <h3 className="text-2xl font-bold text-gray-800">Total: <span className="text-emerald-700">₹{cartTotal}</span></h3>
                        <button onClick={handleCheckout} className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">
                            Proceed to Checkout
                        </button>
                    </div>
                </div>
            )}
            {/* MessageBox removed, global MessageBox in MessageProvider will handle messages */}
        </section>
    );
};

export default CartView;
