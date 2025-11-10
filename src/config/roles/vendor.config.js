import {
    faHome,
    faFileAlt,
    faCheckCircle,
    faUserTie,
  } from '@fortawesome/free-solid-svg-icons';
  
  export const vendorConfig = {
    role: 'vendor',
    displayName: 'Vendor',
    
    dashboard: {
      showQuickStats: false,
      showCharts: false,
      showReconciliationCards: false,
      showReconciliationTable: false,
      showDisbursementTable: true,
      showRecentRequests: true,
      reconciliationLink: null,
      requestsLink: '/vendor/invoices',
    },
  
    navigation: [
      { label: "Dashboard", path: "/vendor/dashboard", icon: faHome },
      { label: "Vendor Panel", path: "/vendor/invoices", icon: faFileAlt },
      { label: "Upload Invoice", path: "/vendor/invoice/add", icon: faCheckCircle },
      { label: "My Profile", path: "/vendor/profile", icon: faUserTie },
    ],
  
    apiEndpoints: {
      funds: false,
      disbursements: true, // Only own disbursements
      reconciliation: false,
      cfms: false,
      requests: true, // Only own invoices
      grants: false,
      vendors: false,
      employees: false,
    },
  
    features: {
      canExportPDF: true,
      canExportCSV: false,
      canApproveGrants: false,
      canManageUsers: false,
      canViewAuditLogs: false,
      canReconcile: false,
    },
  };