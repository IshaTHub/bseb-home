// src/pages/dashboard/EmployeeDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Table, Badge, Button, Spinner, Form } from 'react-bootstrap';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { ToastContainer } from 'react-toastify';
import { CSVLink } from 'react-csv';
import { showToast } from '../../utils/toastManager';
import '../../assets/styles/EmployeeDashboard.css';
//import AdvanceRequestForm from '../employee/DummyAdvanceRequestForm';
const COLORS = ['#1976d2', '#43a047', '#ffa726', '#f44336'];

const EmployeeDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filtered, setFiltered] = useState([]);

  // Fetch all requests for this employee (simulate login)
  // In production, filter by current user
  const currentEmployee = 'Amit Kumar'; // replace with useAuth or context later

  useEffect(() => {
    setLoading(true);
    fetch('http://localhost:5000/requests')
      .then(res => res.json())
      .then(data => {
        const myReq = data.filter(r => r.name === currentEmployee);
        setRequests(myReq);
        setFiltered(myReq);
        setLoading(false);
        showToast("Employee dashboard loaded!", "success");
      })
      .catch(err => {
        setLoading(false);
        setRequests([]); setFiltered([]);
        showToast("Failed to load dashboard", "error");
      });
  }, [currentEmployee]);

  // Filter table
  useEffect(() => {
    if (filterStatus === 'all') {
      setFiltered(requests);
    } else {
      setFiltered(requests.filter(r => r.status === filterStatus));
    }
  }, [filterStatus, requests]);

  // Derived stats
  const advances = requests.filter(r => r.type === "Advance");
  const claims = requests.filter(r => r.type === "Claim");
  const approved = requests.filter(r => r.status === "Approved").length;
  const pending = requests.filter(r => r.status === "Pending").length;
  const rejected = requests.filter(r => r.status === "Rejected").length;

  const advanceAmt = advances.reduce((sum, r) => sum + (r.amount || 0), 0);
  const claimAmt = claims.reduce((sum, r) => sum + (r.amount || 0), 0);

  // Pie status
  const pieData = [
    { name: 'Approved', value: approved },
    { name: 'Pending', value: pending },
    { name: 'Rejected', value: rejected },
  ].filter(e => e.value > 0);

  // For visual separation, color
  const statusToBadge = status =>
    status === "Approved"
      ? "success"
      : status === "Rejected"
        ? "danger"
        : "warning";

  const formatCurrency = n => `₹${n.toLocaleString()}`;

  if (loading) return <div className="text-center py-5"><Spinner /></div>;

  return (
    <div className="employee-dashboard container py-4">
      <ToastContainer />
      <h4 className="mb-3">Employee Dashboard</h4>
      {/* Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <Card className="dashboard-card border-primary shadow-sm">
            <Card.Body>
              <h6 style={{fontSize:'15px'}}>Total Advances</h6>
              <h5 className="text-primary">{formatCurrency(advanceAmt)}</h5>
              <div className="small text-muted">({advances.length} requests)</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-success shadow-sm">
            <Card.Body>
              <h6 style={{fontSize:'15px'}}>Total Claims</h6>
              <h5 className="text-success">{formatCurrency(claimAmt)}</h5>
              <div className="small text-muted">({claims.length} requests)</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-warning shadow-sm">
            <Card.Body>
              <h6 style={{fontSize:'15px'}}>Approved</h6>
              <h4 className="text-success">{approved}</h4>
              <div className="small text-muted">Completed</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-danger shadow-sm">
            <Card.Body>
              <h6 style={{fontSize:'15px'}}>Rejected</h6>
              <h4 className="text-danger">{rejected}</h4>
              <div className="small text-muted">Returned/Disputed</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pie Chart: visual status */}
      <Row className="mb-4">
        <Col md={5}>
          <Card>
            <Card.Body>
              <h6 className="mb-2">Requests Status</h6>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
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
        <Col md={7}>
          <Card>
            <Card.Body className="pb-2">
              <div className="d-flex justify-content-between">
                <h6 className="mb-0">My Advance/Claim Requests</h6>
                <Form.Select
                  size="sm"
                  style={{width: 150}}
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </Form.Select>
              </div>
              <Table striped hover responsive size="sm" className="mt-3">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Type</th>
                    <th>Purpose</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    {/* File/Doc/Audit columns add kar sakte ho */}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length ? filtered.map((row, idx) => (
                    <tr key={row.id}>
                      <td>{idx + 1}</td>
                      <td>{row.type}</td>
                      <td>{row.purpose}</td>
                      <td>{formatCurrency(row.amount)}</td>
                      <td><Badge bg={statusToBadge(row.status)}>{row.status}</Badge></td>
                      <td>{row.submitted_on}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={6} className="text-center text-muted">No data</td></tr>
                  )}
                </tbody>
              </Table>
              <div className="d-flex justify-content-end gap-2">
                <Button variant="outline-success" size="sm">
                  <CSVLink
                    data={filtered}
                    filename={'my-requests.csv'}
                    className="text-decoration-none text-success"
                  >
                    Export CSV
                  </CSVLink>
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Links/Future Actions */}
      <Row>
        <Col>
          <Card className="mt-2">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <span>
                  <b>Want to submit new request?</b>
                </span>
                <div>
                  <Button as="a" href="/employee/advance" variant="primary" className="me-2" size="sm">+ Advance</Button>
                  <Button as="a" href="/employee/claim" variant="success" size="sm">+ Claim</Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default EmployeeDashboard;
