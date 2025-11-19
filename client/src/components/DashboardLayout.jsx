


import React, { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet } from "react-router-dom";  // Import Outlet to render child routes dynamically
import "../App.css";

const DashboardLayout = ({ children,setIsLoggedIn}) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isLargeScreen, setLargeScreen] = useState(window.innerWidth > 768);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setLargeScreen(true);
        setSidebarOpen(true); // Sidebar is automatically open on larger screens
      } else {
        setLargeScreen(false);
        setSidebarOpen(false); // Sidebar is collapsed on smaller screens
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="dashboard d-flex">
      <Sidebar isOpen={isSidebarOpen} setIsLoggedIn={setIsLoggedIn}/>
      <div className="main-content flex-grow-1">
        <Header toggleSidebar={toggleSidebar} />
        <div className="content-wrapper p-3">
          {/* This will render the content of the active route */}
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
