import React, { useState } from 'react';
import FirebaseImageUpload from '../components/FirebaseImageUpload';

const UploadPrescriptionView = ({ isAuthenticated, showPage }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadMessage, setUploadMessage] = useState('');

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
        setUploadMessage('');
    };

    const handleUploadSuccess = (url) => {
        setUploadMessage('✅ Prescription uploaded successfully! Our team will review it shortly.');
        console.log("Uploaded prescription URL:", url);
        // Here we could also save the URL to the user's profile or current cart
    };

    return (
        <section id="upload-prescription" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Upload Your Prescription</h2>
            <p className="text-center text-gray-700 text-lg mb-6">Please upload a clear image of your prescription. Our team will review it and process your order.</p>
            <div className="max-w-md mx-auto text-center">
                
                {!isAuthenticated ? (
                    <div className="p-8 bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center space-y-4">
                        <i className="fas fa-lock text-4xl text-gray-400"></i>
                        <p className="text-gray-600 font-medium text-lg">Please log in to upload a prescription.</p>
                        <button 
                            onClick={() => showPage('login')}
                            className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 shadow-md transform hover:-translate-y-1"
                        >
                            Log In / Register
                        </button>
                    </div>
                ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center">
                        <i className="fas fa-cloud-upload-alt text-6xl text-gray-400 mb-4"></i>
                        <FirebaseImageUpload 
                            onUploadSuccess={handleUploadSuccess} 
                            folder="prescriptions"
                        />
                    </div>
                )}

                {uploadMessage && (
                    <div className={`mt-4 text-center font-semibold text-green-600`}>
                        {uploadMessage}
                    </div>
                )}

                <div className="mt-12 pt-8 border-t border-gray-200">
                    <p className="text-gray-600 font-semibold mb-4">Or use alternative ways to order:</p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => window.location.href = 'tel:+919029122955'}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md flex items-center justify-center flex-1"
                        >
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            Order by Call
                        </button>
                        <button
                            onClick={() => window.location.href = 'https://wa.me/919029122955'}
                            className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md flex items-center justify-center flex-1"
                        >
                            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.246 2.248 3.484 5.232 3.484 8.412-.003 6.557-5.338 11.892-11.893 11.892-1.997-.001-3.951-.5-5.688-1.448l-6.309 1.656zm6.29-4.143c1.489.881 2.947 1.463 4.453 1.464 5.416 0 9.825-4.409 9.827-9.825.001-2.628-1.023-5.1-2.881-6.958-1.858-1.858-4.329-2.88-6.956-2.882-5.416 0-9.825 4.409-9.827 9.825-.001 2.025.513 3.991 1.483 5.729l-.98 3.577 3.881-1.018zm11.235-6.64c-.239-.12-.1.416-.318-.538-.1-.443-.513-.653-.947-.872s-2.17-.12-2.17-.12c-.239-.12-.438-.18-.637.12-.199.3-.777.986-.948 1.169-.17.18-.342.21-.58.09s-1-.371-1.905-1.18c-.704-.627-1.18-1.4-1.319-1.639-.139-.24-.015-.369.106-.488.11-.107.24-.28.36-.42s.16-.24.24-.4.04-.3-.02-.42c-.06-.12-.538-1.295-.737-1.774-.194-.467-.393-.404-.538-.411-.139-.007-.298-.008-.457-.008s-.418.06-.637.3c-.219.24-.836.816-.836 1.99s.856 2.308.976 2.468c.119.16 1.684 2.571 4.079 3.601.57.246 1.015.393 1.36.502.572.181 1.093.155 1.505.094.458-.068 1.413-.577 1.612-1.135.199-.558.199-1.037.139-1.135-.06-.1-.219-.16-.458-.28z"/>
                            </svg>
                            Order by WhatsApp
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default UploadPrescriptionView;
