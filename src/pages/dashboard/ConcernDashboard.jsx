// src/pages/concern/ConcernDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Spinner, Table, Badge, Button } from 'react-bootstrap';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { showToast } from '../../utils/toastManager';
import 'react-toastify/dist/ReactToastify.css';

const COLORS = ['#1976d2', '#43a047', '#ffa726', '#f44336'];

const ConcernDashboard = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fake login for demo; in prod, use actual department (from context/auth)
  const concernDept = 'Store Department';

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/invoices')
      .then(res => res.json())
      .then(data => {
        const filtered = data.filter(inv => inv.assignedTo === concernDept);
        setInvoices(filtered);
        setLoading(false);
        showToast('Concern Dashboard Loaded!','success');
      })
      .catch(err => {
        setLoading(false);
        showToast('Failed to load concern dashboard','error');
      });
  }, []);

  // Status splits
  const total = invoices.length;
  const approved = invoices.filter(inv => inv.status === 'Under Finance Review').length;
  const rejected = invoices.filter(inv => inv.status === 'Rejected').length;
  const settled = invoices.filter(inv => inv.status === 'Settled').length;
  const pending = invoices.filter(inv =>
    ['Pending'].includes(inv.status)
  ).length;
  const acknowledged = invoices.filter(inv => inv.status === 'Inventory Acknowledged').length;

  // Pie Chart Data
  const pieData = [
    { name: 'Approved', value: approved },
    { name: 'Pending', value: pending },
    { name: 'Rejected', value: rejected },
    { name: 'Settled', value: settled },
    { name: 'Acknowledged', value: acknowledged }
  ].filter(e => e.value > 0);

  // 5 Most Recent, for quick monitor/audit trail
  const recent = invoices
    .sort((a, b) => new Date(b.updatedAt || b.invoiceDate) - new Date(a.updatedAt || a.invoiceDate))
    .slice(0, 5);

  if (loading)
    return <div className="text-center py-5"><Spinner animation="border" /></div>;

  return (
    <div className="container py-4 concern-dashboard">
      <ToastContainer />
      <h4 className="mb-4">Concern Department Dashboard</h4>

      {/* Top Cards */}
      <Row className="g-4 mb-4">
        <Col md={2}>
          <Card className="border-start border-primary border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Total Assigned</h6>
              <h4 className="mb-0">{total}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="border-start border-success border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Approved</h6>
              <h4 className="mb-0">{approved}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="border-start border-warning border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Pending</h6>
              <h4 className="mb-0">{pending}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="border-start border-danger border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Rejected</h6>
              <h4 className="mb-0">{rejected}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="border-start border-secondary border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Settled</h6>
              <h4 className="mb-0">{settled}</h4>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="border-start border-info border-4 shadow-sm">
            <Card.Body>
              <h6 className="text-muted">Acknowledged</h6>
              <h4 className="mb-0">{acknowledged}</h4>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pie Chart Section */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h6 className="mb-3">Invoice Status Distribution</h6>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h6 className="mb-3">Recent Invoices (Top 5)</h6>
              <Table striped hover responsive size="sm">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Invoice No.</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.length ? recent.map((row, idx) => (
                    <tr key={row.id}>
                      <td>{idx + 1}</td>
                      <td>{row.invoiceNumber}</td>
                      <td>₹{row.amount.toLocaleString()}</td>
                      <td>
                        <Badge
                          bg={
                            row.status === 'Under Finance Review' ? 'success' :
                            row.status === 'Pending' ? 'warning' :
                            row.status === 'Rejected' ? 'danger' :
                            row.status === 'Settled' ? 'secondary' :
                            row.status === "Inventory Acknowledged" ? 'info' :
                            'primary'
                          }
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td>{(row.updatedAt || row.invoiceDate || '').toString().slice(0,10)}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="text-center text-muted">No recent records</td>
                    </tr>
                  )}
                </tbody>
              </Table>
              <div className="d-flex justify-content-end">
                <Link to="/concern/invoices">
                  <Button variant="outline-primary" size="sm">View All Assigned Invoices</Button>
                </Link>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Action Area */}
      <div className="d-flex gap-3 mb-3 flex-wrap justify-content-end">
        <Link to="/concern/invoices">
          <Button variant="success" size="md">
            Verify/Process Invoices
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default ConcernDashboard;
