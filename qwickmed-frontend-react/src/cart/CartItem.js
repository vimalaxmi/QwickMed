// src/cart/CartItem.js
import React from 'react';

const CartItem = ({ item, updateQuantity, removeFromCart }) => {
    const itemTotal = item.price * item.quantity;
    return (
        <div className="flex items-center justify-between bg-gray-50 p-4 rounded-lg shadow-sm">
            <div className="flex items-center space-x-4">
                <img src={item.imageUrl} alt={item.name} className="w-20 h-20 object-cover rounded-md shadow-sm" />
                <div>
                    <h3 className="text-xl font-semibold text-gray-800">{item.name}</h3>
                    <p className="text-gray-600">Price: ₹{item.price.toFixed(2)}</p>
                </div>
            </div>
            <div className="flex items-center space-x-4">
                <div className="flex items-center border border-gray-300 rounded-lg">
                    <button className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-l-lg quantity-btn" onClick={() => updateQuantity(item.productId, 'decrease')}>-</button>
                    <span className="px-3 py-1 text-lg">{item.quantity}</span>
                    <button className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded-r-lg quantity-btn" onClick={() => updateQuantity(item.productId, 'increase')}>+</button>
                </div>
                <span className="text-xl font-bold text-sky-700">₹{itemTotal.toFixed(2)}</span>
                <button className="text-red-500 hover:text-red-700 text-2xl remove-from-cart-btn" onClick={() => removeFromCart(item.productId)}>
                    <i className="fas fa-times-circle"></i>
                </button>
            </div>
        </div>
    );
};

export default CartItem;
