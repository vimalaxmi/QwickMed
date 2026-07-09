import React, { useEffect, useState } from 'react';

const LoginRegisterView = ({
    handleSendOtp,
    handleVerifyOtp,
    otpStep,
    authError,
    clearAuthError
}) => {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpCode, setOtpCode] = useState('');

    useEffect(() => {
        clearAuthError();
    }, [otpStep, clearAuthError]);

    const onSendOtp = (e) => {
        e.preventDefault();
        let formattedNumber = phoneNumber.trim();
        if (!formattedNumber.startsWith('+')) {
            formattedNumber = `+91${formattedNumber}`;
        }
        handleSendOtp(formattedNumber);
    };

    const onVerifyOtp = (e) => {
        e.preventDefault();
        handleVerifyOtp(otpCode);
    };

    return (
        <section id="login" className="page bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-sky-700 mb-8">Login to QwickMed</h2>
            <p className="text-center text-gray-700 text-lg mb-6">
                Enter your mobile number to receive a secure One-Time Password (OTP).
            </p>
            <div className="max-w-md mx-auto">
                {!otpStep ? (
                    <form id="phone-form" className="space-y-6" onSubmit={onSendOtp}>
                        <div>
                            <label htmlFor="login-mobile" className="block text-gray-700 text-lg font-medium mb-2">Mobile Number</label>
                            <input 
                                type="tel" 
                                id="login-mobile" 
                                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" 
                                placeholder="9876543210" 
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                required 
                            />
                        </div>
                        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">
                            Send OTP
                        </button>
                    </form>
                ) : (
                    <form id="otp-form" className="space-y-6" onSubmit={onVerifyOtp}>
                        <div>
                            <label htmlFor="otp-code" className="block text-gray-700 text-lg font-medium mb-2">Enter OTP</label>
                            <input 
                                type="text" 
                                id="otp-code" 
                                className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg text-center tracking-widest" 
                                placeholder="123456" 
                                maxLength="6"
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                required 
                            />
                        </div>
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">
                            Verify & Login
                        </button>
                    </form>
                )}

                {authError && (
                    <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
                        {authError}
                    </div>
                )}
            </div>
        </section>
    );
};

export default LoginRegisterView;
