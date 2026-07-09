import React from 'react';

const BottomNav = ({ showPage, activePage, isAuthenticated }) => {
    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-6 flex justify-between items-center z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
            <button 
                onClick={() => showPage('landing')}
                className={`flex flex-col items-center gap-1 ${activePage === 'landing' ? 'text-emerald-600' : 'text-gray-400'}`}
            >
                <i className="fas fa-home text-xl"></i>
                <span className="text-[10px] font-bold">Home</span>
            </button>
            
            <button 
                onClick={() => showPage('products')}
                className={`flex flex-col items-center gap-1 ${activePage === 'products' ? 'text-emerald-600' : 'text-gray-400'}`}
            >
                <i className="fas fa-th-large text-xl"></i>
                <span className="text-[10px] font-bold">Store</span>
            </button>

            <button 
                onClick={() => showPage('upload-prescription')}
                className="flex flex-col items-center justify-center bg-emerald-600 text-white w-14 h-14 rounded-full -mt-10 shadow-lg border-4 border-white transition-transform active:scale-95"
            >
                <i className="fas fa-plus text-xl"></i>
            </button>

            <button 
                onClick={() => showPage('orders')}
                className={`flex flex-col items-center gap-1 ${activePage === 'orders' ? 'text-emerald-600' : 'text-gray-400'}`}
            >
                <i className="fas fa-clipboard-list text-xl"></i>
                <span className="text-[10px] font-bold">Orders</span>
            </button>

            <button 
                onClick={() => showPage(isAuthenticated ? 'logout' : 'login')}
                className={`flex flex-col items-center gap-1 ${activePage === 'login' ? 'text-emerald-600' : 'text-gray-400'}`}
            >
                <i className={`fas ${isAuthenticated ? 'fa-sign-out-alt' : 'fa-user'} text-xl`}></i>
                <span className="text-[10px] font-bold">{isAuthenticated ? 'Logout' : 'Account'}</span>
            </button>
        </nav>
    );
};

export default BottomNav;
