import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    
    // Fungsi cek aktif menu
    const isActive = (path) => location.pathname === path 
        ? "text-blue-600 bg-blue-50 font-bold" 
        : "text-gray-500 hover:text-blue-600 hover:bg-gray-50 font-medium";

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">
                    
                    {/* LOGO & BRAND */}
                    <div className="flex items-center gap-4">
                        {/* 👇 UBAH BAGIAN INI 👇 */}
                        <img 
                            src="/predixi-logo.png" 
                            alt="Predixi Logo" 
                            className="w-12 h-12 object-contain drop-shadow-md" 
                        />
                        {/* 👆 ---------------- 👆 */}
                        
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-extrabold text-gray-800 tracking-tight">Predixi</span>
                                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold tracking-wider">v2.0</span>
                            </div>
                            <p className="text-xs text-gray-400 font-medium">AI Intelligence Forecasting System</p>
                        </div>
                    </div>

                    {/* MENU NAVIGASI KANAN */}
                    <div className="flex items-center gap-2">
                        <Link to="/" className={`px-4 py-2 rounded-lg transition-all text-sm ${isActive('/')}`}>
                            <i className="fas fa-chart-line me-2"></i> Dashboard & Simulator
                        </Link>
                        <Link to="/data" className={`px-4 py-2 rounded-lg transition-all text-sm ${isActive('/data')}`}>
                            <i className="fas fa-database me-2"></i> Data Manager
                        </Link>
                    </div>

                </div>
            </div>
        </nav>
    );
};

export default Navbar;