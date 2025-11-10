import {
    faHome,
    faClipboardList,
    faPlusCircle,
    faChartBar,
    faCheckCircle,
    faRupeeSign,
    faBalanceScale,
    faBuilding,
    faUsers,
    faClipboardCheck,
    faUserTie,
    faFileAlt,
    faGear,
    faUserCheck,
    faExchangeAlt,
  } from '@fortawesome/free-solid-svg-icons';
  
  export const adminConfig = {
    role: 'admin',
    displayName: 'Admin',
    
    // Dashboard visibility configuration
    dashboard: {
      showQuickStats: true,
      showCharts: true,
      showReconciliationCards: true,
      showReconciliationTable: true,
      showDisbursementTable: true,
      showRecentRequests: true,
      reconciliationLink: '/admin/reconciliation',
      requestsLink: '/admin/review-employee-requests',
    },
  
    // Sidebar navigation structure
    navigation: [
      {
        label: "Dashboard",
        path: "/admin/dashboard",
        icon: faHome,
      },
      {
        label: "Grants & Aid",
        icon: faClipboardList,
        children: [
          { label: "Add New Grant", path: "/admin/grants/new", icon: faPlusCircle },
          { label: "Grant List", path: "/admin/grants", icon: faClipboardList },
          { label: "Pre-Payment Validation", path: "/admin/pre-validation", icon: faChartBar },
          { label: "Institute Grant Approvals", path: "/admin/institution-grant-approval", icon: faCheckCircle },
          { label: "Grant Reconciliation", path: "/admin/reconciliation", icon: faCheckCircle },
          { label: "Student Fee Reconciliation", path: "/admin/student-reconcile", icon: faCheckCircle },
        ],
      },
      {
        label: "Fund Inflows (Receipts)",
        icon: faRupeeSign,
        children: [
          { label: "Add Fund Receipt", path: "/admin/add-receipt", icon: faPlusCircle },
          { label: "Receipt List", path: "/admin/inflows", icon: faClipboardList },
          { label: "Reconcile Receipts", path: "/admin/receipt/reconcile", icon: faBalanceScale },
        ],
      },
      {
        label: "Fund Outflows",
        icon: faRupeeSign,
        children: [
          { label: "Beneficiaries", path: "/admin/register-beneficiary", icon: faUserCheck },
          { label: "Select Payment Route", path: "/admin/payment-route", icon: faExchangeAlt },
        ],
      },
      {
        label: "Institutions & Vendors",
        icon: faBuilding,
        children: [
          { label: "Institutions List", path: "/admin/institutionslist", icon: faBuilding },
          { label: "Vendors", path: "/admin/vendors", icon: faUsers },
        ],
      },
      {
        label: "Invoices & Employees",
        icon: faClipboardCheck,
        children: [
          { label: "Verify Invoices", path: "/admin/verify-invoices", icon: faClipboardCheck },
          { label: "Review Invoices", path: "/admin/review-invoices", icon: faClipboardList },
          { label: "Review Employee Requests", path: "/admin/review-employee-requests", icon: faClipboardList },
          { label: "Employees", path: "/admin/employees", icon: faUserTie },
          { label: "Orders", path: "/admin/orders", icon: faClipboardCheck },
        ],
      },
      {
        label: "Fund Disbursement",
        icon: faRupeeSign,
        children: [
          { label: "Fund Releases", path: "/admin/fund-releases", icon: faRupeeSign },
        ],
      },
      {
        label: "Reports & Audit",
        icon: faFileAlt,
        children: [
          { label: "Audit Reports", path: "/admin/audit", icon: faFileAlt },
          { label: "Grant Audit Log", path: "/admin/latest-audit", icon: faFileAlt },
          { label: "Vendor Reports", path: "/admin/reports/vendor-invoices", icon: faFileAlt },
          { label: "Fund Summary Reports", path: "/admin/reports/fund-summary", icon: faFileAlt },
          { label: "Employee Request Reports", path: "/admin/reports/employee-requests", icon: faFileAlt },
        ],
      },
      {
        label: "Settings",
        path: "/admin/settings",
        icon: faGear,
      },
    ],
  
    // API endpoints this role can access
    apiEndpoints: {
      funds: true,
      disbursements: true,
      reconciliation: true,
      cfms: true,
      requests: true,
      grants: true,
      vendors: true,
      employees: true,
    },
  
    // Features this role can use
    features: {
      canExportPDF: true,
      canExportCSV: true,
      canApproveGrants: true,
      canManageUsers: true,
      canViewAuditLogs: true,
      canReconcile: true,
    },
  };
  