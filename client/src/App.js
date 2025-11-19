import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./components/DashboardLayout.jsx";
import DashboardPage from "./pages/Dashboard/Dashboard.jsx";
import ProductsPage from "./pages/Product/ProductPage.jsx";
import OrdersPage from "./pages/Order/OrderPage.jsx";
import UsersPage from "./pages/User/UserPage.jsx";
import SettingsPage from "./pages/Setting/SettingPage.jsx";
import LoginPage from "./pages/Login/LoginPage.jsx";
import EditCategoryPage from "./pages/Category/EditCategoryPage.jsx";
import Category from "./pages/Category/Category.jsx";
import ViewCategory from "./pages/Category/ViewCategory.jsx";
import SubCategory from "./pages/SubCategory/SubCategory.jsx";
import Attribute from "./pages/Attribute/Attribute.jsx";
import { BASE_ADMIN_PATH } from "./BaseUrl/baseUrl.jsx";
import UploadExcel from "./pages/UploadCSV/UploadExcel.jsx";
import Success from "./pages/UploadCSV/Success.jsx";
import CmsPage from "./pages/CmsPages/CmsPage.jsx";

export const ROUTES = {
  LOGIN: "login",
  UPLOAD_CSV:"uploadCsv",
  DASHBOARD: "",
  PRODUCTS: "products",
  CATEGORY: "category",
  VIEW_CATEGORY: "view-category/:id",
  EDIT_CATEGORY: "edit-category/:id",
  ORDER: "order",
  USER: "user",
  SUB_CATEGORY: "subCategory",
  ATTRIBUTE: "attribute",
  SETTINGS: "setting",
  SUCCESS : "success",
  CMS : "cmsPages"
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!sessionStorage.getItem("token"));

  const adminRoutes = [
    { path: ROUTES.DASHBOARD, element: <DashboardPage /> },
    { path: ROUTES.PRODUCTS, element: <ProductsPage /> },
    { path: ROUTES.CATEGORY, element: <Category /> },
    { path: ROUTES.VIEW_CATEGORY, element: <ViewCategory /> },
    { path: ROUTES.EDIT_CATEGORY, element: <EditCategoryPage /> },
    { path: ROUTES.ORDER, element: <OrdersPage /> },
    { path: ROUTES.USER, element: <UsersPage /> },
    { path: ROUTES.SUB_CATEGORY, element: <SubCategory /> },
    { path: ROUTES.ATTRIBUTE, element: <Attribute /> },
    { path: ROUTES.SETTINGS, element: <SettingsPage /> },
    { path: ROUTES.UPLOAD_CSV, element: <UploadExcel /> },
    { path: ROUTES.SUCCESS, element: <Success /> },
    { path: ROUTES.CMS, element: <CmsPage /> },
  ];

  return (
    <Router basename={BASE_ADMIN_PATH}>
      <Routes>
        {/* Login Route */}
        <Route
          path={`/${ROUTES.LOGIN}`}
          element={
            isLoggedIn ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage setIsLoggedIn={setIsLoggedIn} />
            )
          }
        />

        {/* Protected Routes */}
        {isLoggedIn ? (
          <Route path="/" element={<DashboardLayout setIsLoggedIn={setIsLoggedIn} />}>
            {adminRoutes.map((route, index) => {
              const fullPath = `/${route.path}`.replace(/\/\/+/g, '/').replace(/\/+$/, '');
              return <Route key={index} path={fullPath} element={route.element} />;
            })}
          </Route>
        ) : (
          <Route path="*" element={<Navigate to={`/${ROUTES.LOGIN}`} replace />} />
        )}
      </Routes>
    </Router>
  );
}

export default App;
