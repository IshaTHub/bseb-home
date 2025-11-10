import axios from "axios";

// Actual backend (7020)
const API_BASE_URL = "https://localhost:7020/api";

// Mock server (5000) for WorkOrders and testing
const MOCK_API_BASE_URL = "http://localhost:5000/api";

let sessionId = null;

// Session ID helpers
export const setSessionId = (id) => {
  sessionId = id;
};
export const getSessionId = () => sessionId;

// ---------------------------
// Actual Backend Client (7020)
// ---------------------------
const ApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

// ---------------------------
// Mock WorkOrders Client (5000)
// ---------------------------
export const WorkOrderApiClient = axios.create({
  baseURL: MOCK_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

WorkOrderApiClient.interceptors.request.use(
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

// ---------------------------
// Vendor API Client (Proxy)
// ---------------------------
export const VendorApiClient = axios.create({
  baseURL: "/vendor-api",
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

// ---------------------------
// Mock Invoice Client (5000)
// ---------------------------
export const InvoiceApiClient = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

InvoiceApiClient.interceptors.request.use(
  (config) => {
    if (sessionId) {
      config.params = {
        ...config.params,
        sessionId,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------------
// Payment API Client (5000 Mock / 7020 Production)
// ---------------------------
// Toggle between mock and production
const USE_MOCK_PAYMENTS = true; // Set to false for production backend

export const PaymentApiClient = axios.create({
  baseURL: USE_MOCK_PAYMENTS ? MOCK_API_BASE_URL : API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

PaymentApiClient.interceptors.request.use(
  (config) => {
    if (sessionId) {
      config.params = {
        ...config.params,
        sessionId,
      };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------------
// Helper Functions - Existing
// ---------------------------

// Backend APIs (7020)
export const getDepartments = () => ApiClient.get("/User/departments");
export const login = (payload) => ApiClient.post("/Auth/login", payload);
export const getInvoiceById = (id) => ApiClient.get(`/Invoice/${id}`);

export const getInvoices = () => ApiClient.get("/Invoice");
export const submitInvoice = (payload) => ApiClient.post("/Invoice/submit", payload);
export const updateInvoice = (payload) => ApiClient.post("/Invoice/update", payload);
export const deleteInvoice = (id) => ApiClient.post("/Invoice/delete", { id });
export const getInvoicesByVendor = (vendorId) => ApiClient.get(`/Invoice/byvendor/${vendorId}`);
export const getInvoicesByDeptStatus = (departmentId, status) =>
  ApiClient.get(`/Invoice/bydepartment/${departmentId}/${status}`);
export const getInvoicesByStatus = (status) => ApiClient.get(`/Invoice/bystatus/${status}`);
export const returnInvoice = ({ id, remark }) =>
  ApiClient.post(`/Invoice/return?id=${id}&remark=${encodeURIComponent(remark)}`);
export const recommendInvoice = ({ id, remark, recommended_to }) =>
  ApiClient.post(
    `/Invoice/recommend/${id}?remark=${encodeURIComponent(remark)}&recommended_to=${recommended_to}`
  );
export const updateInvoiceStatus = ({ id, status, remark }) =>
  ApiClient.post(`/Invoice/status?id=${id}&status=${status}&remark=${encodeURIComponent(remark)}`);

// WorkOrder APIs (5000 - Mock)
export const getWorkOrders = () => WorkOrderApiClient.get("/WorkOrders");
export const getWorkOrderById = (id) => WorkOrderApiClient.get(`/WorkOrders/${id}`);
export const createWorkOrder = (payload) => WorkOrderApiClient.post("/WorkOrders/create", payload);
export const updateWorkOrder = (payload) => WorkOrderApiClient.post("/WorkOrders/update", payload);
export const deleteWorkOrder = (id) => WorkOrderApiClient.post(`/WorkOrders/delete/${id}`);

// Invoice APIs (Mock - 5000)
// export const getInvoices = () => InvoiceApiClient.get("/Invoice");
// export const getInvoiceById = (id) => InvoiceApiClient.get(`/Invoice/${id}`);
// export const submitInvoice = (payload) => InvoiceApiClient.post("/Invoice/submit", payload);
// export const updateInvoice = (payload) => InvoiceApiClient.post("/Invoice/update", payload);
// export const deleteInvoice = (id) => InvoiceApiClient.post("/Invoice/delete", { id });
// export const getInvoicesByVendor = (vendorId) =>
//   InvoiceApiClient.get(`/Invoice/byvendor/${vendorId}`);
// export const getInvoicesByDeptStatus = (departmentId, status) =>
//   InvoiceApiClient.get(`/Invoice/bydepartment/${departmentId}/${status}`);
// export const getInvoicesByStatus = (status) => InvoiceApiClient.get(`/Invoice/bystatus/${status}`);
// export const returnInvoice = ({ id, remark }) =>
//   InvoiceApiClient.post(`/Invoice/return?id=${id}&remark=${encodeURIComponent(remark)}`);
// export const recommendInvoice = ({ id, remark, recommended_to }) =>
//   InvoiceApiClient.post(
//     `/Invoice/recommend/${id}?remark=${encodeURIComponent(remark)}&recommended_to=${recommended_to}`
//   );
// export const updateInvoiceStatus = ({ id, status, remark }) =>
//   InvoiceApiClient.post(
//     `/Invoice/status?id=${id}&status=${status}&remark=${encodeURIComponent(remark)}`
//   );

// Vendor APIs (proxy)
export const getVendorCardDetails = () => VendorApiClient.get("/Employee/GetVendorCardDetails");

// ---------------------------
// Payment Helper Functions (NEW)
// ---------------------------

// GET all payments
export const getPayments = () => PaymentApiClient.get("/Payments");

// GET payment by ID
export const getPaymentById = (id) => PaymentApiClient.get(`/Payments/${id}`);

// GET payments by invoice ID
export const getPaymentsByInvoice = (invoiceId) =>
  PaymentApiClient.get(`/Payments/invoice/${invoiceId}`);

// POST create payment
export const createPayment = (payload) => PaymentApiClient.post("/Payments/create", payload);

// POST update payment
export const updatePayment = (payload) => PaymentApiClient.post("/Payments/update", payload);

// POST delete payment
export const deletePayment = (id) => PaymentApiClient.post("/Payments/delete", { id });

// GET export payments with filters
export const exportPayments = (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.vendorId) params.append("vendorId", filters.vendorId);
  if (filters.invoiceId) params.append("invoiceId", filters.invoiceId);
  if (filters.from) params.append("from", filters.from);
  if (filters.to) params.append("to", filters.to);

  return PaymentApiClient.get(`/Payments/export?${params.toString()}`);
};

export default ApiClient;
