// src/pages/dashboard/AuditorDashboard.jsx

import React, { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';
import { Card, Row, Col, Button, Table, Badge, Tabs, Tab, Spinner } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { showToast } from '../../utils/toastManager';

const COLORS = ['#4caf50', '#ff9800', '#f44336', '#1976d2', '#ffc107', '#ffa726'];

const AuditorDashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('invoices');
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('http://localhost:5000/invoices').then(res => res.json()),
      fetch('http://localhost:5000/audits').then(res => res.json()),
    ]).then(([invoiceData, auditData]) => {
      setInvoices(invoiceData || []);
      setAudits(auditData || []);
      showToast("Auditor Dashboard Loaded!","success","audit-load");
    }).catch(err => {
      setInvoices([]);
      setAudits([]);
      showToast("Failed to load data!","error","audit-load-err");
    }).finally(() => setLoading(false));
  }, []);

  // --- Invoices quick stats ---
  const total = invoices.length;
  const acknowledged = invoices.filter(inv => inv.status === 'Inventory Acknowledged').length;
  const disputed = invoices.filter(inv => inv.status === 'Rejected').length;
  const pending = invoices.filter(inv =>
    ['Pending', 'Under Finance Review'].includes(inv.status)
  ).length;
  const settled = invoices.filter(inv => inv.status === 'Settled').length;

  // Pie data
  const chartData = [
    { name: 'Acknowledged', value: acknowledged },
    { name: 'Pending', value: pending },
    { name: 'Settled', value: settled },
    { name: 'Rejected', value: disputed }
  ].filter(e => e.value > 0);

  // --- Recent Audits section ---
  const recentAudits = audits
    .sort((a, b) => new Date(b.uploaded_on) - new Date(a.uploaded_on))
    .slice(0, 5);

  // --- Recent Disputed/Rejected ---
  const disputes = invoices.filter(inv => inv.status === "Rejected" || inv.auditor_status === "Disputed");

  // --- Recent Acknowledged ---
  const acknowledgements = invoices.filter(inv => inv.status === "Inventory Acknowledged")
    .sort((a, b) => new Date(b.updatedAt || b.inventoryUpdatedAt || 0) - new Date(a.updatedAt || a.inventoryUpdatedAt || 0))
    .slice(0, 5);

  if (loading)
    return <div className="text-center my-5"><Spinner /> Loading audit dashboard...</div>;

  return (
    <div className="container-fluid py-4 auditor-dashboard">
      <ToastContainer />
      <h4 className="mb-3">Auditor Dashboard</h4>

      {/* Summary Cards */}
      <Row className="mb-4 g-4">
        <Col md={3}>
          <Card className="dashboard-card shadow border-primary">
            <Card.Body className="text-center">
              <h6>Total Invoices Audited</h6>
              <h3 className="text-primary">{total}</h3>
              <div className="small text-muted">All Time</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card shadow border-success">
            <Card.Body className="text-center">
              <h6>Acknowledged</h6>
              <h3 className="text-success">{acknowledged}</h3>
              <div className="small text-muted">By Inventory</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card shadow border-warning">
            <Card.Body className="text-center">
              <h6>Pending</h6>
              <h3 className="text-warning">{pending}</h3>
              <div className="small text-muted">Audit Review</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card shadow border-danger">
            <Card.Body className="text-center">
              <h6>Disputed / Rejected</h6>
              <h3 className="text-danger">{disputed}</h3>
              <div className="small text-muted">Issues Found</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pie Chart */}
      <Card className="mb-4 shadow border-0">
        <Card.Body>
          <h6 className="mb-3">Audit Status Distribution</h6>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={105}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card.Body>
      </Card>

      {/* Tabs: Acknowledgements | Disputes | Latest Audits */}
      <Tabs
        activeKey={tab}
        onSelect={setTab}
        className="mb-4"
        variant="tabs"
      >
        <Tab eventKey="invoices" title="Recent Acknowledgements">
          <Table striped hover responsive size="sm" className="mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice No.</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Inventory Note</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {acknowledgements.length ? acknowledgements.map((inv, idx) => (
                <tr key={inv.id}>
                  <td>{idx + 1}</td>
                  <td>{inv.invoiceNumber}</td>
                  <td>{inv.vendor}</td>
                  <td>₹{inv.amount.toLocaleString()}</td>
                  <td>{inv.inventoryRemarks || '-'}</td>
                  <td>{(inv.inventoryUpdatedAt || inv.updatedAt || '').toString().slice(0, 10)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center text-muted">No acknowledgements found.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>
        <Tab eventKey="disputes" title="Disputes / Rejections">
          <Table striped hover responsive size="sm" className="mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice No.</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {disputes.length ? disputes.map((inv, idx) => (
                <tr key={inv.id}>
                  <td>{idx + 1}</td>
                  <td>{inv.invoiceNumber}</td>
                  <td>{inv.vendor}</td>
                  <td>₹{inv.amount.toLocaleString()}</td>
                  <td>
                    <Badge bg="danger">{inv.status}</Badge>
                  </td>
                  <td>{inv.remarks || inv.auditor_remarks || '-'}</td>
                  <td>{(inv.updatedAt || '').toString().slice(0, 10)}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="text-center text-muted">No rejected/dispute invoices.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>
        <Tab eventKey="audits" title="Recent Audit Reports">
          <Table striped hover responsive size="sm" className="mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Status</th>
                <th>Type/Source</th>
                <th>Remarks</th>
                <th>Date</th>
                <th>File</th>
              </tr>
            </thead>
            <tbody>
              {recentAudits.length ? recentAudits.map((a, idx) => (
                <tr key={a.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <Badge bg={a.status === "Verified" ? "success" :
                      a.status === "Disputed" ? "danger" : "warning"}>
                      {a.status}
                    </Badge>
                  </td>
                  <td>{a.source}</td>
                  <td>{a.remarks}</td>
                  <td>{a.uploaded_on}</td>
                  <td>
                    {a.file && (
                      <a
                        href={`/${a.file}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-link btn-sm text-primary"
                      >
                        Report
                      </a>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="text-center text-muted">No audit reports uploaded recently.</td>
                </tr>
              )}
            </tbody>
          </Table>
        </Tab>
      </Tabs>

      <div className="d-flex justify-content-end gap-3">
        <Link to="/auditor/claims">
          <Button variant="outline-success" size="md">
            Review Claims
          </Button>
        </Link>
        <Link to="/audit/logs">
          <Button variant="dark" size="md">
            Audit Logs
          </Button>
        </Link>
        <Link to="/auditor/reports">
          <Button variant="outline-primary" size="md">
            All Reports
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default AuditorDashboard;
