// src/services/ApiClient.js
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:7020/api";

let sessionId = null;

// Session ID helper
export const setSessionId = (id) => {
  sessionId = id;
};
export const getSessionId = () => sessionId;

// Base Axios instance for backend API
const ApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - attach sessionId
ApiClient.interceptors.request.use(
  (config) => {
    if (sessionId) {
      config.params = {
        ...config.params,
        sessionId: sessionId,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
ApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("user");
      setSessionId(null);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default ApiClient;

// ---------------------------
// Vendor API helper using Vite proxy
// ---------------------------

export const VendorApiClient = axios.create({
  baseURL: "/vendor-api", // proxy path
  headers: {
    "Content-Type": "application/json",
  },
});

VendorApiClient.interceptors.request.use(
  (config) => {
    if (sessionId) {
      config.params = {
        ...config.params,
        sessionId: sessionId,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

VendorApiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

// ---------------------------
// Helper functions for APIs
// ---------------------------

// Backend APIs
export const getDepartments = () => ApiClient.get("/User/departments");
export const createWorkOrder = (payload) => ApiClient.post("/WorkOrders/create", payload);

// Vendor APIs (via Vite proxy)
export const getVendorCardDetails = () => VendorApiClient.get("/Employee/GetVendorCardDetails");
