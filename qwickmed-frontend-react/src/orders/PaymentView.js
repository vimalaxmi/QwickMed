// src/orders/PaymentView.js
import React from 'react';
import { callApi } from '../api/api'; // Import callApi

const PaymentView = ({ showPage, currentOrderId, currentOrderTotal }) => {
    const [paymentMessage, setPaymentMessage] = React.useState('');
    const [selectedMethod, setSelectedMethod] = React.useState('Card');
    const [isProcessing, setIsProcessing] = React.useState(false);

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setPaymentMessage(`Processing payment via ${selectedMethod}...`);

        setTimeout(async () => {
            try {
                const updateResponse = await callApi(`/orders/status/${currentOrderId}`, 'PUT', { status: 'Paid' });

                if (updateResponse.success) {
                    setPaymentMessage(`Payment for Order ID ${currentOrderId} successful via ${selectedMethod}!`);
                    setTimeout(() => {
                        setPaymentMessage('');
                        setIsProcessing(false);
                        showPage('orders');
                    }, 2000);
                } else {
                    setPaymentMessage(`Payment for Order ID ${currentOrderId} successful via ${selectedMethod}! However, could not update order status.`);
                    setIsProcessing(false);
                    console.error('Failed to update order status on backend:', updateResponse.message);
                }
            } catch (error) {
                console.error('Error updating order status:', error);
                setPaymentMessage('Payment failed via ${selectedMethod}. Please try again. (Backend update error)');
                setIsProcessing(false);
            }
        }, 2000); // Simulate 2-second payment processing time
    };

    return (
        <section id="payment" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Complete Your Payment</h2>
            <p className="text-center text-gray-700 text-lg mb-6">Select your preferred payment method to finalize your order. Your order details are provided below.</p>
            <div className="max-w-md mx-auto">
                <div className="bg-gray-100 p-6 rounded-lg text-center mb-6">
                    <p className="text-xl text-gray-700 font-medium mb-2">Order ID: <span className="font-semibold text-teal-800">{currentOrderId}</span></p>
                    <p className="text-3xl text-gray-800 font-bold">Total Amount: <span className="font-extrabold text-emerald-700">₹{currentOrderTotal.toFixed(2)}</span></p>
                </div>

                <h3 className="text-2xl font-bold text-teal-700 mb-4">Choose Payment Method:</h3>
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                    <div className="flex items-center bg-gray-50 p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors duration-200">
                        <input type="radio" id="payment-card" name="paymentMethod" value="Card" className="form-radio h-5 w-5 text-emerald-600 focus:ring-emerald-500" checked={selectedMethod === 'Card'} onChange={() => setSelectedMethod('Card')} />
                        <label htmlFor="payment-card" className="ml-3 text-lg font-medium text-gray-700 flex items-center">
                            <i className="fas fa-credit-card mr-2 text-xl"></i>Credit/Debit Card
                        </label>
                    </div>
                    <div className="flex items-center bg-gray-50 p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors duration-200">
                        <input type="radio" id="payment-upi" name="paymentMethod" value="UPI" className="form-radio h-5 w-5 text-emerald-600 focus:ring-emerald-500" checked={selectedMethod === 'UPI'} onChange={() => setSelectedMethod('UPI')} />
                        <label htmlFor="payment-upi" className="ml-3 text-lg font-medium text-gray-700 flex items-center">
                            <i className="fas fa-qrcode mr-2 text-xl"></i>UPI (Google Pay, PhonePe, Paytm)
                        </label>
                    </div>
                    <div className="flex items-center bg-gray-50 p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors duration-200">
                        <input type="radio" id="payment-netbanking" name="paymentMethod" value="NetBanking" className="form-radio h-5 w-5 text-emerald-600 focus:ring-emerald-500" checked={selectedMethod === 'NetBanking'} onChange={() => setSelectedMethod('NetBanking')} />
                        <label htmlFor="payment-netbanking" className="ml-3 text-lg font-medium text-gray-700 flex items-center">
                            <i className="fas fa-bank mr-2 text-xl"></i>Net Banking
                        </label>
                    </div>
                    <div className="flex items-center bg-gray-50 p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors duration-200">
                        <input type="radio" id="payment-cod" name="paymentMethod" value="COD" className="form-radio h-5 w-5 text-emerald-600 focus:ring-emerald-500" checked={selectedMethod === 'COD'} onChange={() => setSelectedMethod('COD')} />
                        <label htmlFor="payment-cod" className="ml-3 text-lg font-medium text-gray-700 flex items-center">
                            <i className="fas fa-hand-holding-usd mr-2 text-xl"></i>Cash on Delivery
                        </label>
                    </div>

                    <button type="submit" id="confirm-payment-button" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md mt-6" disabled={isProcessing}>
                        {isProcessing ? 'Processing...' : 'Confirm Payment'}
                    </button>
                    {paymentMessage && (
                        <div className={`mt-4 text-center font-semibold ${paymentMessage.includes('successful') ? 'text-green-600' : (paymentMessage.includes('could not update') ? 'text-orange-600' : 'text-red-600')}`}>
                            {paymentMessage}
                        </div>
                    )}
                </form>
            </div>
        </section>
    );
};

export default PaymentView;
