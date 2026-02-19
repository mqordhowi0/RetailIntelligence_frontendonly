import React from 'react';
import Navbar from '../components/Layout/Navbar';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#f8f9fc] font-sans text-gray-600 flex flex-col">
      <Navbar />
      <main className="max-w-7xl mx-auto p-6 md:p-8 flex-grow w-full">
          {children}
      </main>
      
      {/* GLOBAL FOOTER */}
      <footer className="w-full text-center py-6 bg-white border-t border-gray-200 mt-auto">
          <p className="text-sm text-gray-400 font-medium">
              &copy; {new Date().getFullYear()} Predixi. Dibuat oleh <span className="font-bold text-blue-500">Muhammad Qordhowi Abdurrahman</span>.
          </p>
      </footer>
    </div>
  );
};

export default MainLayout;