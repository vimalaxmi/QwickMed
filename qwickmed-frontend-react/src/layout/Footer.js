// src/layout/Footer.js
import React from 'react';
import Logo from '../common/Logo';

const Footer = ({ showPage }) => {
    return (
        <footer className="hidden md:block bg-white text-slate-600 py-16 px-4 sm:px-6 mt-auto border-t border-slate-200">
            {/* Trust Signals Row */}
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 pb-12 border-b border-slate-100 text-center">
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center text-sky-600 text-2xl mb-4">
                        <i className="fas fa-shield-alt"></i>
                    </div>
                    <h4 className="font-bold text-slate-800 text-lg mb-2">100% Genuine Medicines</h4>
                    <p className="text-sm text-slate-500 max-w-xs">Directly sourced from trusted manufacturers and distributors.</p>
                </div>
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center text-sky-600 text-2xl mb-4">
                        <i className="fas fa-shipping-fast"></i>
                    </div>
                    <h4 className="font-bold text-slate-800 text-lg mb-2">Fast Local Delivery</h4>
                    <p className="text-sm text-slate-500 max-w-xs">Get your medicines delivered securely to your doorstep.</p>
                </div>
                <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center text-sky-600 text-2xl mb-4">
                        <i className="fas fa-lock"></i>
                    </div>
                    <h4 className="font-bold text-slate-800 text-lg mb-2">Secure Payments</h4>
                    <p className="text-sm text-slate-500 max-w-xs">Your data is safe. We use industry-standard encryption.</p>
                </div>
            </div>

            <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 text-center md:text-left">
                {/* Brand & Description */}
                <div className="lg:col-span-1">
                    <div className="flex justify-center md:justify-start cursor-pointer" onClick={() => showPage('landing')}>
                        <Logo iconSize="w-10 h-10" textSize="text-2xl" textColor="text-sky-700" className="mb-4" />
                    </div>
                    <p className="text-slate-500 leading-relaxed mb-6 text-sm mt-4">
                        Your trusted neighborhood pharmacy. Quality medicines, precise billing, and caring support.
                    </p>
                </div>

                {/* Company */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5">Company</h3>
                    <ul className="space-y-3 text-sm">
                        <li><button type="button" onClick={() => showPage('landing')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">About Us</button></li>
                        <li><button type="button" onClick={() => showPage('help-center')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Contact Us</button></li>
                        <li><button type="button" className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Careers</button></li>
                    </ul>
                </div>

                {/* Our Services */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5">Services</h3>
                    <ul className="space-y-3 text-sm">
                        <li><button type="button" onClick={() => showPage('products')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Order Medicines</button></li>
                        <li><button type="button" className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Upload Prescription</button></li>
                        <li><button type="button" className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Health Records</button></li>
                    </ul>
                </div>

                {/* Support */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5">Support</h3>
                    <ul className="space-y-3 text-sm">
                        <li><button type="button" onClick={() => showPage('help-center')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Help Center</button></li>
                        <li><button type="button" onClick={() => showPage('privacy-policy')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Privacy Policy</button></li>
                        <li><button type="button" onClick={() => showPage('terms-conditions')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Terms & Conditions</button></li>
                        <li><button type="button" onClick={() => showPage('return-policy')} className="text-slate-500 hover:text-sky-600 transition-colors duration-300">Return Policy</button></li>
                    </ul>
                </div>

                {/* Contact & Social */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-5">Connect</h3>
                    <p className="text-slate-500 leading-relaxed mb-3 text-sm">
                        Shop no. 737, Sector 15, Koperkhairane, Navi Mumbai - 400709
                    </p>
                    <p className="text-slate-500 leading-relaxed text-sm mb-4">
                        Phone: <a href="tel:+919029122955" className="hover:text-sky-600 font-bold text-slate-800 transition-colors">+91 90291 22955</a>
                    </p>
                    <div className="flex justify-center md:justify-start space-x-4 mt-2">
                        <button type="button" aria-label="Facebook" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-sky-100 hover:text-sky-600 transition-all"><i className="fab fa-facebook-f text-sm"></i></button>
                        <button type="button" aria-label="Twitter" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-sky-100 hover:text-sky-600 transition-all"><i className="fab fa-twitter text-sm"></i></button>
                        <button type="button" aria-label="Instagram" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-sky-100 hover:text-sky-600 transition-all"><i className="fab fa-instagram text-sm"></i></button>
                    </div>
                </div>
            </div>
            
            <div className="container mx-auto text-center text-slate-400 mt-16 pt-8 border-t border-slate-100 text-sm">
                &copy; {new Date().getFullYear()} QwickMed Pharmacy. All rights reserved. Built for local care.
            </div>
        </footer>
    );
}

export default Footer;
