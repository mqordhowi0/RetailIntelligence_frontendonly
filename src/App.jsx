import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

// Import Pages
import DataManager from './pages/DataManager'; 
import Mapping from './pages/Mapping';
import Dashboard from './pages/Dashboard';
import DataDetail from './pages/DataDetail';

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          {/* Dashboard Utama */}
          <Route path="/" element={<Dashboard />} />
          
          {/* Halaman Data */}
          <Route path="/data" element={<DataManager />} />
          
          {/* Halaman Mapping */}
          <Route path="/data/mapping/:id" element={<Mapping />} />

          <Route path="/data/detail/:id" element={<DataDetail />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;