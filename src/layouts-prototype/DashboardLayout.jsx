// src/layouts/DashboardLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import Topbar from '../components/common/Topbar';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';
import '../assets/styles/DashboardLayout.css';
import { useState } from 'react';

const DashboardLayout = () => {

  const [sidebarVisible, setSidebarVisible] = useState(false);

return (
  <div className="d-flex flex-column vh-100">
    <div className="sticky-top bg-white shadow-sm z-3">
      <Topbar onToggleSidebar={() => setSidebarVisible(!sidebarVisible)} />
    </div>

    {/* Sidebar + Content */}
    <div className="d-flex flex-grow-1 overflow-hidden">
<Sidebar show={sidebarVisible} setShow={setSidebarVisible} isMobile={window.innerWidth <= 768} />
      {/* Optional: sidebar backdrop on mobile */}
      {sidebarVisible && <div className="sidebar-backdrop" onClick={() => setSidebarVisible(false)} />}
      <div className="flex-grow-1 d-flex flex-column overflow-auto">
        <main className="flex-grow-1 p-4 overflow-y-auto">
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  </div>
);
}
export default DashboardLayout;