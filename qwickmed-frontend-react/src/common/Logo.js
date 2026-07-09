import React from 'react';

const Logo = ({ iconSize = "w-10 h-10", textSize = "text-2xl", textColor = "text-white", className = "" }) => {
    return (
        <div className={`flex items-center gap-3 ${textColor} ${className}`}>
            <div className={`${iconSize} flex-shrink-0 flex items-center justify-center bg-white rounded-lg p-1`}>
                <svg viewBox="0 0 100 100" className="w-full h-full text-sky-600" xmlns="http://www.w3.org/2000/svg">
                    {/* Stylized Q - Circle on top with Plus sign inside */}
                    <circle cx="50" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="12" />
                    {/* Plus sign inside the Q */}
                    <line x1="42" y1="32" x2="58" y2="32" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                    <line x1="50" y1="24" x2="50" y2="40" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                    
                    {/* Horizontal line - Tail of Q and Top of M */}
                    <line x1="10" y1="62" x2="90" y2="62" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
                    
                    {/* Stylized M - Below the line */}
                    {/* Outer legs of M */}
                    <path d="M25 62 V95 M75 62 V95" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
                    
                    {/* Single Middle Stroke of M */}
                    <line x1="50" y1="62" x2="50" y2="92" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
                </svg>
            </div>
            <span className={`${textSize} font-black tracking-tight leading-none`}>QwickMed</span>
        </div>
    );
};

export default Logo;
