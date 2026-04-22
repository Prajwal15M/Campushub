import React from 'react';

const Logo = ({ className = "", size = "md" }) => {
  const isLarge = size === "lg";
  
  return (
    <div className={`flex items-center ${isLarge ? 'gap-5' : 'gap-3'} cursor-pointer group select-none transition-transform duration-300 hover:scale-105 ${className}`}>
        
        {/* The SVG Shield/Hub Icon */}
        <div className="relative group-hover:-rotate-3 transition-transform duration-300 shrink-0">
            {/* Background Glow Effect */}
            <div className={`absolute inset-0 bg-blue-500 rounded-full blur-xl transition-opacity duration-300 ${isLarge ? 'opacity-40 group-hover:opacity-70' : 'opacity-20 group-hover:opacity-50'}`}></div>
            
            {/* Pure Code SVG Graphic */}
            <svg viewBox="0 0 100 110" className={`relative ${isLarge ? 'w-20 h-20' : 'w-10 h-10'} drop-shadow-2xl`}>
                <defs>
                    <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1e3a8a" /> 
                        <stop offset="100%" stopColor="#2563eb" />
                    </linearGradient>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#fcd34d" /> 
                        <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                </defs>
                
                <path d="M50 5 L90 20 L90 60 C90 85 50 105 50 105 C50 105 10 85 10 60 L10 20 Z" fill="url(#shieldGrad)" stroke="url(#goldGrad)" strokeWidth="3" strokeLinejoin="round"/>
                <path d="M50 12 L83 25 L83 58 C83 78 50 95 50 95 C50 95 17 78 17 58 L17 25 Z" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"/>
                <path d="M50 18 L52.5 24.5 L59.5 25.5 L54.5 30.5 L56 37.5 L50 34 L44 37.5 L45.5 30.5 L40.5 25.5 L47.5 24.5 Z" fill="url(#goldGrad)" />
                <path d="M35 50 L50 65 L65 50 M50 65 L50 85" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" className="opacity-90"/>
                <circle cx="50" cy="65" r="6" fill="white" />
                <circle cx="35" cy="50" r="4.5" fill="url(#goldGrad)" />
                <circle cx="65" cy="50" r="4.5" fill="url(#goldGrad)" />
                <circle cx="50" cy="85" r="4.5" fill="url(#goldGrad)" />
            </svg>
        </div>

        {/* The Typography Section */}
        <div className="flex flex-col justify-center">
            <span className={`${isLarge ? 'text-4xl' : 'text-xl'} font-extrabold tracking-tight text-white leading-none drop-shadow-md`}>
                CAMPUS<span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-500">HUB</span>
            </span>
            <span className={`${isLarge ? 'text-[0.65rem] mt-1.5 ml-1' : 'text-[0.45rem] mt-1 ml-0.5'} font-bold tracking-[0.25em] text-blue-200 uppercase opacity-80`}>
                Unified Events
            </span>
        </div>
    </div>
  );
};

export default Logo;
