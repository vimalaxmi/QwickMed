import React, { useEffect } from 'react';

const LoginRegisterView = ({
    authMode,
    setAuthMode,
    handleLoginRegisterSubmit,
    authError,
    clearAuthError
}) => {

    useEffect(() => {
        // Clear auth error when component mounts or authMode changes
        clearAuthError();
    }, [authMode, clearAuthError]);

    return (
        <section id="login" className="bg-white p-8 rounded-lg shadow-xl">
            <h2 className="text-4xl font-bold text-center text-teal-700 mb-8">{authMode === 'login' ? 'Login to QwickMed' : 'Register for QwickMed'}</h2>
            <p className="text-center text-gray-700 text-lg mb-6">
                {authMode === 'login' ? 'Access your personal account, manage your orders, and enjoy a personalized shopping experience. Register if you don\'t have an account.' : 'Join QwickMed today! Create an account to start ordering medicines with ease.'}
            </p>
            <div className="max-w-md mx-auto">
                <form id={authMode === 'login' ? "login-form" : "register-form"} className="space-y-6" onSubmit={handleLoginRegisterSubmit}>
                    {authMode === 'login' ? (
                        <>
                            <div>
                                <label htmlFor="login-mobile" className="block text-gray-700 text-lg font-medium mb-2">Mobile Number</label>
                                <input type="tel" id="login-mobile" name="mobile" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Enter your mobile number" pattern="[0-9]{10}" title="Please enter a 10-digit mobile number" required />
                            </div>
                            <div>
                                <label htmlFor="login-password" className="block text-gray-700 text-lg font-medium mb-2">Password</label>
                                <input type="password" id="login-password" name="password" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Enter your password" required />
                            </div>
                            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">Login</button>
                        </>
                    ) : (
                        <>
                            <div>
                                <label htmlFor="register-name" className="block text-gray-700 text-lg font-medium mb-2">Full Name</label>
                                <input type="text" id="register-name" name="name" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Enter your full name" required />
                            </div>
                            <div>
                                <label htmlFor="register-mobile" className="block text-gray-700 text-lg font-medium mb-2">Mobile Number</label>
                                <input type="tel" id="register-mobile" name="mobile" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Enter your 10-digit mobile number" pattern="[0-9]{10}" title="Please enter a 10-digit mobile number" required />
                            </div>
                            <div>
                                <label htmlFor="register-password" className="block text-gray-700 text-lg font-medium mb-2">Password</label>
                                <input type="password" id="register-password" name="password" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Choose a password" required />
                            </div>
                            <div>
                                <label htmlFor="confirm-password" className="block text-gray-700 text-lg font-medium mb-2">Confirm Password</label>
                                <input type="password" id="confirm-password" name="confirmPassword" className="w-full px-5 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-lg" placeholder="Confirm your password" required />
                            </div>
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-xl shadow-md">Register</button>
                        </>
                    )}
                </form>
                {authError && (
                    <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center">
                        {authError}
                    </div>
                )}
                <p className="text-center text-gray-600 mt-6 text-md">
                    <button
                        type="button"
                        onClick={() => {
                            setAuthMode(authMode === 'login' ? 'register' : 'login');
                            clearAuthError(); // Clear error when switching modes
                        }}
                        className="text-emerald-600 hover:underline focus:outline-none"
                    >
                        {authMode === 'login' ? "Don't have an account? Register now" : "Already have an account? Login here"}
                    </button>
                </p>
            </div>
        </section>
    );
};

export default LoginRegisterView;
