import React, { useState, useEffect, memo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Row, Col, Table, Badge, Button, Spinner, Form, Alert } from 'react-bootstrap';
import { Pie, Line } from 'react-chartjs-2';
import { ToastContainer, toast } from 'react-toastify';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import 'react-toastify/dist/ReactToastify.css';
import 'chart.js/auto';
import { Link } from 'react-router-dom';
import { getRoleConfig, hasFeature } from '../../config/roles';
import '../../assets/styles/AdminDashboard.css';

// ============================================
// UTILITY FUNCTIONS
// ============================================
const logAudit = async (action, user, remarks) => {
  try {
    await fetch("http://localhost:5000/auditLogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: `audit-${Date.now()}`,
        action,
        by: user || "User",
        date: new Date().toISOString(),
        remarks,
      }),
    });
  } catch (err) {
    console.error("Audit log failed:", err);
  }
};

const formatCurrency = (num) => {
  if (!num || isNaN(num)) return '₹0';
  return `₹${(num / 100000).toFixed(2)}L`;
};

// ============================================
// SHARED COMPONENTS (Memoized)
// ============================================
const QuickStatsCards = memo(({ grantStats, formatCurrency }) => (
  <Row className="mb-4 g-4">
    <Col md={3}>
      <Card className="dashboard-card p-3 border-success">
        <Card.Body>
          <h6>Total Grant Released</h6>
          <h4 className="text-success">{formatCurrency(grantStats.totalReleased)}</h4>
          <small className="text-muted">This Fiscal</small>
        </Card.Body>
      </Card>
    </Col>
    <Col md={3}>
      <Card className="dashboard-card p-3 border-warning">
        <Card.Body>
          <h6>Pending Approvals</h6>
          <h4 className="text-warning">{grantStats.pending}</h4>
          <small className="text-muted">Awaiting action</small>
        </Card.Body>
      </Card>
    </Col>
    <Col md={3}>
      <Card className="dashboard-card p-3 border-primary">
        <Card.Body>
          <h6>Approved Grants</h6>
          <h4 className="text-primary">{grantStats.approved}</h4>
          <small className="text-muted">Completed/Settled</small>
        </Card.Body>
      </Card>
    </Col>
    <Col md={3}>
      <Card className="dashboard-card p-3 border-danger">
        <Card.Body>
          <h6>Rejected Grants</h6>
          <h4 className="text-danger">{grantStats.rejected}</h4>
          <small className="text-muted">Declined/Returned</small>
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

const ChartsSection = memo(({ lineData, pieData, grantStats }) => (
  <Row className="mb-4 g-4">
    <Col md={7}>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6 className="mb-3">Disbursements Trend (last 5)</h6>
          <Line data={lineData} options={{
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
          }} />
          {!lineData.datasets[0]?.data?.length && (
            <div className="text-muted text-center mt-3">No disbursement data yet</div>
          )}
        </Card.Body>
      </Card>
    </Col>
    <Col md={5}>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6 className="mb-3">Grant Status Overview</h6>
          <Pie data={pieData} options={{
            plugins: { legend: { position: 'bottom' } }
          }} />
          {!grantStats.approved && !grantStats.pending && !grantStats.rejected && (
            <div className="text-muted text-center mt-3">No grant status data yet</div>
          )}
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

const ReconciliationCards = memo(({ reconciliationData, tallyMismatchAmount, cfmsData }) => (
  <Row className="mb-4 g-4">
    <Col md={4}>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6>ERP vs CFMS Reconciliation</h6>
          <h5>
            <Badge bg="danger">
              {reconciliationData.filter(item => item.status === 'Mismatch').length} Mismatches
            </Badge>
          </h5>
          <small className="text-muted">Last checked: Today</small>
        </Card.Body>
      </Card>
    </Col>
    <Col md={4}>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6>ERP vs Tally Reconciliation</h6>
          <h5>
            <Badge bg="warning text-dark">
              ₹{(tallyMismatchAmount / 100000).toFixed(2)}L Mismatch
            </Badge>
          </h5>
          <small className="text-muted">Needs review</small>
        </Card.Body>
      </Card>
    </Col>
    <Col md={4}>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6>CFMS Settlement Status</h6>
          <h5>
            <Badge bg="success">
              {cfmsData.successRate ? `${cfmsData.successRate}% Success` : "No Data"}
            </Badge>
          </h5>
          <small className="text-muted">{cfmsData.pendingBatches || 0} pending batches</small>
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

const ReconciliationTable = memo(({ reconciliationData, viewFullLink }) => (
  <Row className="mb-4">
    <Col>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <h6 className="mb-2">🔍 Reconciliation (ERP vs Tally)</h6>
          <Table bordered striped responsive size="sm" className="mb-2">
            <thead>
              <tr>
                <th>#</th>
                <th>Fund ID</th>
                <th>ERP Amount</th>
                <th>Tally Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {reconciliationData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center text-muted">No reconciliation records yet</td>
                </tr>
              ) : (
                reconciliationData.map((rec, idx) => (
                  <tr key={rec.id}>
                    <td>{idx + 1}</td>
                    <td>{rec.fundId}</td>
                    <td>₹{rec.erpAmount?.toLocaleString() ?? 0}</td>
                    <td>₹{rec.tallyAmount?.toLocaleString() ?? 0}</td>
                    <td>
                      <Badge bg={rec.status === 'Matched' ? 'success' : 'danger'}>{rec.status}</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
          {viewFullLink && (
            <div className="d-flex justify-content-end">
              <Link to={viewFullLink}>
                <Button variant="outline-primary" size="sm">View Full Report</Button>
              </Link>
            </div>
          )}
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

const DisbursementTable = memo(({ filteredDisbursements, fundDisbFilter, handleFundDisbFilter, formatCurrency, exportPDF, canExportPDF, canExportCSV }) => (
  <Row>
    <Col>
      <Card className="dashboard-card p-3">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0">Latest Fund Disbursements</h6>
            <div>
              <Form.Control
                type="text"
                value={fundDisbFilter}
                onChange={handleFundDisbFilter}
                placeholder="Search Fund ID / remarks..."
                size="sm"
                style={{ width: 220, display: 'inline', marginRight: 12 }}
              />
              {canExportCSV && (
                <Button variant="outline-success" size="sm" className="me-2">
                  <CSVLink
                    data={filteredDisbursements}
                    filename={'disbursements.csv'}
                    className="text-decoration-none text-success"
                  >
                    Export CSV
                  </CSVLink>
                </Button>
              )}
              {canExportPDF && (
                <Button variant="outline-danger" size="sm" onClick={exportPDF}>
                  Export PDF
                </Button>
              )}
            </div>
          </div>
          <Table striped hover responsive className="transaction-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Fund ID</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Date</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filteredDisbursements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted">No disbursements found</td>
                </tr>
              ) : (
                filteredDisbursements.map((txn, idx) => (
                  <tr key={txn.id}>
                    <td>{idx + 1}</td>
                    <td>{txn.fundId}</td>
                    <td>{formatCurrency(txn.amount)}</td>
                    <td>{txn.mode}</td>
                    <td>{txn.date}</td>
                    <td>{txn.remarks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

const RecentRequestsTable = memo(({ recentRequests, viewAllLink }) => (
  <Row>
    <Col md={8}>
      <Card className="dashboard-card p-3 mt-4">
        <Card.Body>
          <h6 className="mb-2">Recent Advance/Claim Requests</h6>
          <Table striped responsive hover size="sm">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted">No recent requests</td>
                </tr>
              ) : (
                recentRequests.map((req, idx) => (
                  <tr key={req.id}>
                    <td>{idx + 1}</td>
                    <td>{req.name || req.employeeId || req.vendor || '-'}</td>
                    <td>{req.type}</td>
                    <td>₹{req.amount}</td>
                    <td>
                      <Badge bg={
                        req.status === "Approved" ? "success" :
                          req.status === "Rejected" ? "danger" : "warning"
                      }>
                        {req.status}
                      </Badge>
                    </td>
                    <td>{req.submitted_on}</td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
          {viewAllLink && (
            <div className="d-flex justify-content-end">
              <Link to={viewAllLink}>
                <Button variant="outline-info" size="sm">View All Requests</Button>
              </Link>
            </div>
          )}
        </Card.Body>
      </Card>
    </Col>
  </Row>
));

// ============================================
// MAIN DASHBOARD COMPONENT
// ============================================
const Dashboard = () => {
  const { user } = useAuth();
  const userRole = user?.role?.toLowerCase() || 'employee';
  const roleConfig = getRoleConfig(userRole);
  const dashboardConfig = roleConfig.dashboard;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tallyMismatchAmount, setTallyMismatchAmount] = useState(0);
  const [funds, setFunds] = useState([]);
  const [disbursements, setDisbursements] = useState([]);
  const [cfmsData, setCfmsData] = useState({ matched: 0, pendingBatches: 0, successRate: 0 });
  const [reconciliationData, setReconciliationData] = useState([]);
  const [grantStats, setGrantStats] = useState({
    totalReleased: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [recentRequests, setRecentRequests] = useState([]);
  const [fundDisbFilter, setFundDisbFilter] = useState('');
  const [filteredDisbursements, setFilteredDisbursements] = useState([]);

  // Data Fetching
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const requests = [];

        if (dashboardConfig.showQuickStats || dashboardConfig.showCharts) {
          requests.push(fetch('http://localhost:5000/funds'));
        }
        if (dashboardConfig.showDisbursementTable) {
          requests.push(fetch('http://localhost:5000/disbursements'));
        }
        if (dashboardConfig.showReconciliationCards || dashboardConfig.showReconciliationTable) {
          requests.push(fetch('http://localhost:5000/reconciliation'));
          requests.push(fetch('http://localhost:5000/cfmsPayments'));
        }
        if (dashboardConfig.showRecentRequests) {
          requests.push(fetch('http://localhost:5000/requests?_sort=submitted_on&_order=desc&_limit=5'));
        }

        const responses = await Promise.all(requests);
        let dataIndex = 0;

        if (dashboardConfig.showQuickStats || dashboardConfig.showCharts) {
          const fundData = await responses[dataIndex++].json();
          setFunds(fundData);

          const totalReleased = fundData
            .filter(f => f.status !== 'Pending')
            .reduce((sum, f) => sum + (f.disbursed || 0), 0);
          const pending = fundData.filter(f => f.status === 'Pending').length;
          const approved = fundData.filter(f => f.status === 'Completed').length;
          const rejected = fundData.filter(f => f.status === 'Rejected').length;

          setGrantStats({ totalReleased, pending, approved, rejected });
        }

        if (dashboardConfig.showDisbursementTable) {
          const disbData = await responses[dataIndex++].json();
          setDisbursements(disbData);
          setFilteredDisbursements(disbData);
        }

        if (dashboardConfig.showReconciliationCards || dashboardConfig.showReconciliationTable) {
          const recData = await responses[dataIndex++].json();
          const cfmsJson = await responses[dataIndex++].json();
          setReconciliationData(recData);
          setCfmsData(cfmsJson);

          const mismatchAmount = recData
            .filter(item => item.status === 'Mismatch')
            .reduce((sum, r) => sum + Math.abs(r.erpAmount - r.tallyAmount), 0);
          setTallyMismatchAmount(mismatchAmount);
        }

        if (dashboardConfig.showRecentRequests) {
          const recReqData = await responses[dataIndex++].json();
          if (userRole === 'employee' || userRole === 'vendor') {
            const filteredReqs = recReqData.filter(req =>
              req.employeeId === user?.userId || req.vendor === user?.email
            );
            setRecentRequests(filteredReqs);
          } else {
            setRecentRequests(recReqData);
          }
        }

        await logAudit('Dashboard Viewed', user?.email, `${roleConfig.displayName} dashboard loaded`);
        toast.success(`📊 ${roleConfig.displayName} Dashboard Loaded`);
      } catch (err) {
        setError('❌ Failed to load dashboard data');
        toast.error('❌ Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [userRole, user?.userId, user?.email]);

  const pieData = {
    labels: ['Approved', 'Pending', 'Rejected'],
    datasets: [{
      data: [grantStats.approved, grantStats.pending, grantStats.rejected],
      backgroundColor: ['#198754', '#ffc107', '#dc3545'],
      hoverOffset: 6,
    }],
  };

  const last5Disbursements = disbursements.slice(-5);
  const lineData = {
    labels: last5Disbursements.map(d => d.date),
    datasets: [{
      label: 'Disbursement (₹)',
      data: last5Disbursements.map(d => d.amount),
      borderColor: "#198754",
      backgroundColor: "rgba(25,135,84,0.2)",
      tension: 0.4,
    }]
  };

  const handleFundDisbFilter = (e) => {
    const v = e.target.value;
    setFundDisbFilter(v);
    if (!v) return setFilteredDisbursements(disbursements);
    setFilteredDisbursements(disbursements.filter(d =>
      d.fundId?.toString().toLowerCase().includes(v.toLowerCase()) ||
      (d.remarks || '').toLowerCase().includes(v.toLowerCase())
    ));
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Fund Disbursement Report', 14, 10);
    doc.autoTable({
      startY: 20,
      head: [['#', 'Fund ID', 'Amount', 'Mode', 'Date', 'Remarks']],
      body: disbursements.map((d, i) => [
        i + 1,
        d.fundId,
        formatCurrency(d.amount),
        d.mode,
        d.date,
        d.remarks,
      ]),
    });
    doc.save('disbursement-report.pdf');
  };

  return (
    <div className="admin-dashboard">
      <ToastContainer />
      <h4 className="mb-3">📊 {roleConfig.displayName} Dashboard</h4>

      {loading ? (
        <div className="text-center my-5">
          <Spinner animation="grow" />
        </div>
      ) : error ? (
        <Alert variant="danger">{error}</Alert>
      ) : (
        <>
          {dashboardConfig.showQuickStats && (
            <QuickStatsCards grantStats={grantStats} formatCurrency={formatCurrency} />
          )}

          {dashboardConfig.showCharts && (
            <ChartsSection lineData={lineData} pieData={pieData} grantStats={grantStats} />
          )}

          {dashboardConfig.showReconciliationCards && (
            <ReconciliationCards
              reconciliationData={reconciliationData}
              tallyMismatchAmount={tallyMismatchAmount}
              cfmsData={cfmsData}
            />
          )}

          {dashboardConfig.showReconciliationTable && (
            <ReconciliationTable
              reconciliationData={reconciliationData}
              viewFullLink={dashboardConfig.reconciliationLink}
            />
          )}

          {dashboardConfig.showDisbursementTable && (
            <DisbursementTable
              filteredDisbursements={filteredDisbursements}
              fundDisbFilter={fundDisbFilter}
              handleFundDisbFilter={handleFundDisbFilter}
              formatCurrency={formatCurrency}
              exportPDF={exportPDF}
              canExportPDF={hasFeature(userRole, 'canExportPDF')}
              canExportCSV={hasFeature(userRole, 'canExportCSV')}
            />
          )}

          {dashboardConfig.showRecentRequests && (
            <RecentRequestsTable
              recentRequests={recentRequests}
              viewAllLink={dashboardConfig.requestsLink}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;