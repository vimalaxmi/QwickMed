import React, { useState } from 'react';
import FirebaseImageUpload from './components/FirebaseImageUpload';

const UploadPrescription = ({
    isAuthenticated,
    setCurrentView,
    onPrescriptionUploaded // New prop to handle the final URL
}) => {
    const [prescriptionUrl, setPrescriptionUrl] = useState('');

    const handleUploadSuccess = (url) => {
        setPrescriptionUrl(url);
        if (onPrescriptionUploaded) {
            onPrescriptionUploaded(url);
        }
    };

    return (
        <section id="upload-prescription" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">Upload Your Prescription</h2>
            <p className="text-center text-gray-700 text-lg mb-6">
                Easily upload your doctor's prescription. Our pharmacists will review it and assist you with your medication needs.
                Ensure the image is clear and legible.
            </p>
            <div className="max-w-md mx-auto text-center">
                {!isAuthenticated ? (
                    <p className="text-red-500">Please login to upload a prescription.</p>
                ) : (
                    <>
                        <FirebaseImageUpload 
                            onUploadSuccess={handleUploadSuccess} 
                            folder="prescriptions"
                        />
                        {prescriptionUrl && (
                            <div className="mt-4 p-4 bg-emerald-50 rounded text-emerald-700 font-semibold">
                                ✅ Prescription Uploaded Successfully!
                            </div>
                        )}
                    </>
                )}
              </div>
          </section>
    );
};

export default UploadPrescription;
