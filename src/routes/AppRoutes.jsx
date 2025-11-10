// src/routes/AppRoutes.jsx
import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import DashboardLayout from "../layouts-prototype/DashboardLayout";
import AuthLayout from "../layouts/AuthLayout";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ProtectedRoute from "../pages/Auth/ProtectedRoute";

// Eager Loading - Login page
import Login from "../pages/Auth/Login";
import CreateInvoice from "../modules/VendorModule/CreateInvoice";


// Lazy Loading - Pages
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
// const NotFound = lazy(() => import("../pages/Error/NotFound"));

// User Management
// const CreateUser = lazy(() => import("../pages/user/CreateUser"));
// const UserList = lazy(() => import("../pages/user/UserList"));

// Department Management
// const CreateDepartment = lazy(() => import("../pages/department/CreateDepartment"));
// const DepartmentList = lazy(() => import("../pages/department/DepartmentList"));




// Loading Component
const LoadingFallback = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
          </Route>
{/* 
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<ContactUs />} /> */}

          {/* Protected Routes */}
          {/* <Route element={<ProtectedRoute />}> */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/createinvoice" element={<CreateInvoice />} />

              {/* User Management */}
              {/* <Route path="/dashboard/createusers" element={<CreateUser />} />
              <Route path="/dashboard/userslist" element={<UserList />} /> */}

              {/* Department Management */}
              {/* <Route path="/dashboard/createdepartments" element={<CreateDepartment />} />
              <Route path="/dashboard/departmentslist" element={<DepartmentList />} /> */}
            </Route> 
          {/* </Route> */}

        </Routes>
      </Suspense>
    </>
  );
};

export default AppRoutes;
