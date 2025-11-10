// src/pages/dashboard/DashboardHome.jsx
import { useContext } from 'react';
import { AuthContext } from '../../auth/AuthContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import CardWidget from '../../components/CardWidget';

function DashboardHome({ role }) {
  const { user } = useContext(AuthContext);

  // Mock data for demonstration
  const mockData = {
    admin: {
      title: 'Admin Dashboard',
      widgets: [
        { title: 'Total Vendors', value: 150, icon: 'group' },
        { title: 'Pending Payments', value: 25, icon: 'money' },
        { title: 'Audit Logs', value: 300, icon: 'audit' },
      ],
      actions: [
        { label: 'Configure System', path: '/admin/config' },
        { label: 'View Audit Logs', path: '/admin/audit' },
        { label: 'Reconcile Payments', path: '/admin/reconcile' },
      ],
    },
    employee: {
      title: 'Employee Dashboard',
      widgets: [
        { title: 'Pending Claims', value: 5, icon: 'claim' },
        { title: 'Approved Advances', value: 2, icon: 'advance' },
      ],
      actions: [
        { label: 'Submit Claim', path: '/employee/claim' },
        { label: 'Request Advance', path: '/employee/advance' },
      ],
    },
    vendor: {
      title: 'Vendor Dashboard',
      widgets: [
        { title: 'Submitted Invoices', value: 10, icon: 'invoice' },
        { title: 'Pending Payments', value: 3, icon: 'money' },
      ],
      actions: [
        { label: 'Upload Invoice', path: '/vendor/invoice' },
        { label: 'View Profile', path: '/vendor/profile' },
      ],
    },
    'finance-head': {
      title: 'Finance Head Dashboard',
      widgets: [
        { title: 'Pending Approvals', value: 20, icon: 'approve' },
        { title: 'Grants Disbursed', value: 50, icon: 'grant' },
      ],
      actions: [
        { label: 'Approve Grants', path: '/finance-head/grant' },
        { label: 'Settle Payments', path: '/finance-head/settle' },
      ],
    },
    auditor: {
      title: 'Auditor Dashboard',
      widgets: [
        { title: 'Audit Logs', value: 300, icon: 'audit' },
        { title: 'Compliance Issues', value: 5, icon: 'compliance' },
      ],
      actions: [
        { label: 'View Reports', path: '/auditor/reports' },
        { label: 'Compliance Tools', path: '/auditor/compliance' },
      ],
    },
    others: {
      title: 'Others Dashboard',
      widgets: [
        { title: 'Approved Actions', value: 10, icon: 'action' },
      ],
      actions: [
        { label: 'View Approved Actions', path: '/others/actions' },
      ],
    },
  };

  const { title, widgets, actions } = mockData[role] || mockData['admin'];

  return (
    <DashboardLayout>
      <h1>{title}</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
        {widgets.map((widget, index) => (
          <CardWidget key={index} {...widget} />
        ))}
      </div>
      <h2>Actions</h2>
      <ul>
        {actions.map((action, index) => (
          <li key={index}>
            <a href={action.path}>{action.label}</a>
          </li>
        ))}
      </ul>
    </DashboardLayout>
  );
}

export default DashboardHome;