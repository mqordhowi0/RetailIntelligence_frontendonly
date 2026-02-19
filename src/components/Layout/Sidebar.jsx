import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  const activeClass = "bg-white/10 text-white shadow-sm";
  const inactiveClass = "text-white/70 hover:bg-white/5 hover:text-white";

  return (
    <aside className="w-64 bg-[#4e73df] text-white hidden md:flex flex-col fixed h-full z-20 shadow-xl">
      {/* Brand */}
      <div className="h-16 flex items-center justify-center border-b border-white/10 mb-4">
        <h1 className="font-extrabold text-xl tracking-wider flex items-center gap-2">
            🚀 PREDIXI <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">PRO</span>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        <NavLink 
            to="/" 
            className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive ? activeClass : inactiveClass}`
            }
        >
            <span>📊</span> Dashboard
        </NavLink>

        <NavLink 
            to="/data" 
            className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive ? activeClass : inactiveClass}`
            }
        >
            <span>💾</span> Data Manager
        </NavLink>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 text-center">
        <p className="text-xs text-white/40">© 2026 Retail Intelligence</p>
      </div>
    </aside>
  );
};

export default Sidebar;