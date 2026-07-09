import React, { useState } from 'react';

const PaymentView = ({ showPage, currentOrderId, currentOrderTotal, showMessage, userMobile, userName }) => {
    const [selectedMethod, setSelectedMethod] = useState('cod'); // Default to Cash on Delivery (assuming this is still the intent for this file)

    // Define payment options
    const paymentOptions = [
        { id: 'cod', name: 'Cash on Delivery' },
        { id: 'card', name: 'Credit/Debit Card (Placeholder)' },
        { id: 'upi', name: 'UPI (Placeholder)' },
        // Add more payment options here
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        handlePayment(selectedMethod); // Pass the selected method ID directly
    };

    if (!currentOrderId || currentOrderTotal === null) {
        return (
            <section id="payment" className="bg-white p-8 rounded-lg shadow-xl text-center">
                <h2 className="text-3xl font-bold text-teal-700 mb-4">Payment Details</h2>
                <p className="text-gray-600">Order details not available. Please try placing your order again.</p>
            </section>
        );
    }

    return (
        <section id="payment" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Complete Your Payment</h2>
            <div className="max-w-md mx-auto">
                <div className="bg-gray-100 p-6 rounded-lg mb-6 shadow">
                    <p className="text-lg text-gray-700">Order ID: <span className="font-semibold text-gray-900">{currentOrderId}</span></p>
                    <p className="text-2xl text-emerald-600 font-bold">Total Amount: ₹{parseFloat(currentOrderTotal).toFixed(2)}</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Select Payment Method:</h3>
                    <div className="space-y-3 mb-6">
                        {paymentOptions.map(option => (
                            <label key={option.id} className="flex items-center p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-200">
                                <input
                                    type="radio"
                                    name="paymentMethod" // Name attribute is important for radio button grouping
                                    value={option.id}
                                    checked={selectedMethod === option.id}
                                    onChange={(e) => setSelectedMethod(e.target.value)}
                                    className="form-radio h-5 w-5 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="ml-3 text-gray-700 text-lg">{option.name}</span>
                            </label>
                        ))}
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md"
                    >
                        Pay ₹{parseFloat(currentOrderTotal).toFixed(2)}
                    </button>
                </form>
            </div>
        </section>
    );
};

export default PaymentView;
