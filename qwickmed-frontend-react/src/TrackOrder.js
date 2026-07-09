import React from 'react';
// import { useMessage } from './contexts/MessageContext'; // Import if this component needs to show its own messages

const TrackOrder = ({ handleTrackOrder, trackingResult }) => {
    // const { showMessage } = useMessage(); // If TrackOrder needs to trigger its own independent messages
    // trackMessage, setTrackMessage, MessageBox props removed, App.js's handleTrackOrder uses global MessageContext
    return (
        <section id="track-order" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Track Your Order</h2>
            <p className="text-center text-gray-700 text-lg mb-6">Enter your Order ID below to see the current status of your shipment.</p>
            <div className="max-w-md mx-auto">
                <form id="track-order-form" className="flex items-center space-x-4 mb-8" onSubmit={handleTrackOrder}>
                    <input
                        type="text"
                        id="track-order-id"
                        name="orderId" // Ensure name attribute is set for form submission
                        placeholder="Enter Order ID (e.g., MV123456789)"
                        className="flex-1 px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg"
                        required
                    />
                    <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">Track</button>
                </form>
                {trackingResult && (
                    <div id="tracking-result" className="bg-gray-50 p-6 rounded-lg shadow-md">
                        <h3 className="text-2xl font-bold text-teal-700 mb-3">Order ID: {trackingResult.orderId}</h3>
                        <p className="text-gray-700 mb-2">Status: <span className={`font-semibold ${trackingResult.status === 'Paid' ? 'text-green-600' : 'text-blue-600'}`}>{trackingResult.status}</span></p>
                        <p className="text-gray-700 mb-2">Order Date: {new Date(trackingResult.orderDate).toLocaleString('en-IN')}</p>
                        <p className="text-gray-700">Estimated Delivery: <span className="font-semibold">{trackingResult.estimatedDelivery || 'N/A'}</span></p>
                    </div>
                )}
                {/* MessageBox removed, global MessageBox in MessageProvider will handle messages */}
            </div>
        </section>
    );
};
 
export default TrackOrder;
