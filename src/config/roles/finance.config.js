import {
    faChartBar,
    faRupeeSign,
    faCheckCircle,
    faClipboardCheck,
    faFileAlt,
    faMoneyCheckAlt,
  } from '@fortawesome/free-solid-svg-icons';
  
  export const financeConfig = {
    role: 'finance',
    displayName: 'Finance Officer',
    
    dashboard: {
      showQuickStats: true,
      showCharts: true,
      showReconciliationCards: true,
      showReconciliationTable: true,
      showDisbursementTable: true,
      showRecentRequests: false,
      reconciliationLink: '/finance/reconciliation',
      requestsLink: null,
    },
  
    navigation: [
      { label: "Dashboard", path: "/finance/dashboard", icon: faChartBar },
      { label: "Finance Panel", path: "/finance/invoices", icon: faRupeeSign },
      { label: "Finance Verification", path: "/finance/invoices-verification", icon: faRupeeSign },
      { label: "Fund Disbursement Tracker", path: "/finance/fund-disbursement-trakker", icon: faCheckCircle },
      { label: "Advice Delivery Receipt", path: "/finance/advice-delivery-receipt", icon: faCheckCircle },
      { label: "Aid Approvals", path: "/finance/aid-approvals", icon: faClipboardCheck },
      { label: "Advice Receipts", path: "/finance/advice", icon: faFileAlt },
      { label: "Employee Advance Review", path: "/finance/review-employee-requests", icon: faRupeeSign },
      { label: "Student Fee Reconciliation", path: "/finance/student-fee-reconciliation", icon: faCheckCircle },
      { label: "Student Fee Summary", path: "/finance/student-fee-summary", icon: faCheckCircle },
      { label: "Fee Discrepancy-Resolver", path: "/finance/fee-discrepancy-resolver", icon: faCheckCircle },
      { label: "Finalize Payments", path: "/finance/payment", icon: faMoneyCheckAlt },
    ],
  
    apiEndpoints: {
      funds: true,
      disbursements: true,
      reconciliation: true,
      cfms: true,
      requests: true,
      grants: true,
      vendors: true,
      employees: false,
    },
  
    features: {
      canExportPDF: true,
      canExportCSV: true,
      canApproveGrants: true,
      canManageUsers: false,
      canViewAuditLogs: true,
      canReconcile: true,
    },
  };