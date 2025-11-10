import {
    faHome,
    faRupeeSign,
    faCheckCircle,
    faClipboardList,
  } from '@fortawesome/free-solid-svg-icons';
  
  export const employeeConfig = {
    role: 'employee',
    displayName: 'Employee',
    
    dashboard: {
      showQuickStats: false,
      showCharts: false,
      showReconciliationCards: false,
      showReconciliationTable: false,
      showDisbursementTable: false,
      showRecentRequests: true,
      reconciliationLink: null,
      requestsLink: '/employee/requests',
    },
  
    navigation: [
      { label: "Dashboard", path: "/employee/dashboard", icon: faHome },
      { label: "Advance Request", path: "/employee/advance", icon: faRupeeSign },
      { label: "Claim Reimbursement", path: "/employee/claim", icon: faCheckCircle },
      { label: "My Requests", path: "/employee/requests", icon: faClipboardList },
      { label: "Orders", path: "/employee/orders", icon: faClipboardList },
    ],
  
    apiEndpoints: {
      funds: false,
      disbursements: false,
      reconciliation: false,
      cfms: false,
      requests: true, // Only own requests
      grants: false,
      vendors: false,
      employees: false,
    },
  
    features: {
      canExportPDF: false,
      canExportCSV: false,
      canApproveGrants: false,
      canManageUsers: false,
      canViewAuditLogs: false,
      canReconcile: false,
    },
  };