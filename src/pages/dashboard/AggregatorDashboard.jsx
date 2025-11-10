// src/pages/dashboard/AggregatorDashboard.jsx

import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Card, Row, Col, Badge, Table, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { showToast } from '../../utils/toastManager';

const COLORS = ['#4caf50', '#ffc107', '#1976d2', '#ff9800', '#f44336'];

const AggregatorDashboard = () => {
  const [funds, setFunds] = useState([]);
  const [disbursements, setDisbursements] = useState([]);
  const [fundReceipts, setFundReceipts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Aggregate fetch
  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('http://localhost:5000/funds').then(res => res.json()),
      fetch('http://localhost:5000/disbursements').then(res => res.json()),
      fetch('http://localhost:5000/fundReceipts').then(res => res.json())
    ]).then(([fundsData, disbData, receiptData]) => {
      setFunds(fundsData.map(f => ({
        ...f,
        allocated: Number(f.allocated) || 0,
        disbursed: Number(f.disbursed) || 0,
        status: f.status || 'Pending'
      })));
      setDisbursements(disbData);
      setFundReceipts(receiptData || []);
      setLoading(false);
      showToast('Aggregator Dashboard Loaded!','success');
    }).catch(err => {
      setFunds([]); setDisbursements([]); setFundReceipts([]);
      setLoading(false);
      showToast('Failed to load aggregator dashboard','error');
    });
  }, []);

  // High-level stats
  const totalAllocated = funds.reduce((sum, f) => sum + (f.allocated || 0), 0);
  const totalDisbursed = funds.reduce((sum, f) => sum + (f.disbursed || 0), 0);
  const totalInstitutions = [...new Set(funds.map((f) => f.institution))].length;
  const pendingAllocations = funds.filter(f => f.status === 'Pending');
  const completedAllocations = funds.filter(f => f.status === 'Completed');

  // Pie for pending/completed
  const pieData = [
    { name: 'Disbursed', value: totalDisbursed },
    { name: 'Pending', value: totalAllocated - totalDisbursed }
  ];

  // Line chart: institution-wise or latest 6 disbursements (demo)
  const lineData =
    disbursements.length > 0
      ? disbursements.slice(-7).map(d => ({
          date: d.date,
          amount: d.amount,
        }))
      : [];

  // Institution-wise fund summary
  const instFunds = funds.reduce((acc, fund) => {
    if (!acc[fund.institution]) acc[fund.institution] = 0;
    acc[fund.institution] += Number(fund.allocated) || 0;
    return acc;
  }, {});
  const instData = Object.entries(instFunds).map(([name, value]) => ({ name, value }));

  // Recent Fund Receipts (Top 3)
  const recentReceipts = [...fundReceipts]
    .sort((a, b) => new Date(b.dateOfCollection) - new Date(a.dateOfCollection))
    .slice(0, 3);

  if (loading)
    return <div className="text-center py-5">Loading dashboard...</div>;

  return (
    <div className="container-fluid p-4 aggregator-dashboard">
      <ToastContainer />
      <h4 className="mb-4">Aggregator Dashboard</h4>

      {/* Top Cards */}
      <Row className="g-4 mb-4">
        <Col md={3}>
          <Card className="dashboard-card border-success shadow-sm">
            <Card.Body>
              <h6>Total Grant Allocated</h6>
              <h4 className="text-success">₹ {totalAllocated.toLocaleString()}</h4>
              <div className="small text-muted">Allotment across institutions</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-primary shadow-sm">
            <Card.Body>
              <h6>Total Disbursed</h6>
              <h4 className="text-primary">₹ {totalDisbursed.toLocaleString()}</h4>
              <div className="small text-muted">Till date</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-warning shadow-sm">
            <Card.Body>
              <h6>Institutions</h6>
              <h4 className="text-warning">{totalInstitutions}</h4>
              <div className="small text-muted">Active</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="dashboard-card border-danger shadow-sm">
            <Card.Body>
              <h6>Pending Allocations</h6>
              <h4 className="text-danger">{pendingAllocations.length}</h4>
              <div className="small text-muted">To be processed</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pie & Trend */}
      <Row className="g-4 mb-4">
        <Col md={6}>
          <Card className="dashboard-card shadow-sm">
            <Card.Body>
              <h6 className="mb-2">Fund Disbursement Status</h6>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label>
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="dashboard-card shadow-sm">
            <Card.Body>
              <h6 className="mb-2">Disbursements Trend</h6>
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={lineData}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="amount" stroke="#1976d2" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-muted">No disbursements yet.</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Institution-wise Pie breakdown (usage demo) */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="dashboard-card shadow-sm">
            <Card.Body>
              <h6 className="mb-2">Allocation by Institution</h6>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={instData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                      {instData.map((entry, idx) => (
                        <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="dashboard-card shadow-sm">
            <Card.Body>
              <h6 className="mb-2">Recent Fund Receipts</h6>
              <Table size="sm" className="mb-1" responsive>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Source</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReceipts.length ? recentReceipts.map((r) => (
                    <tr key={r.id}>
                      <td>{r.dateOfCollection || r.taggedAt?.split('T')[0]}</td>
                      <td>{r.sourceType} - {r.sourceName}</td>
                      <td>₹ {Number(r.amount).toLocaleString()}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan={3} className="text-center text-muted">No receipts</td></tr>
                  )}
                </tbody>
              </Table>
              <Link to="/aggregator/fund-flow">
                <Button size="sm" variant="outline-primary">View All Fund Receipts</Button>
              </Link>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Pending Allocations: Quick Disbursement */}
      <Card className="dashboard-card shadow-sm mb-4">
        <Card.Body>
          <h6 className="mb-2">Pending Allocations</h6>
          <Table striped hover responsive size="sm" className="mb-1">
            <thead>
              <tr>
                <th>Institution</th>
                <th>Requested Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingAllocations.length ? pendingAllocations.map(row => (
                <tr key={row.id}>
                  <td>{row.institution}</td>
                  <td>₹ {(Number(row.allocated) || 0).toLocaleString()}</td>
                  <td>
                    <Badge bg="warning text-dark">Pending</Badge>
                  </td>
                  <td>
                    <Link
                      to={`/aggregator/disbursement-action/${row.id}`}
                      className="btn btn-sm btn-success"
                    >Disburse</Link>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center text-muted">No pending allocations</td>
                </tr>
              )}
            </tbody>
          </Table>
          <Link to="/aggregator/pending-allocations">
            <Button size="sm" variant="outline-secondary">View All Pending</Button>
          </Link>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AggregatorDashboard;
