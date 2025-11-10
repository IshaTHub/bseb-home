
import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import 'chart.js/auto';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const AdminReportsDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [funds, setFunds] = useState([]);

  useEffect(() => {
    const fetchAll = async () => {
      const [reqRes, invRes, fundRes] = await Promise.all([
        fetch('http://localhost:5000/requests'),
        fetch('http://localhost:5000/invoices'),
        fetch('http://localhost:5000/funds')
      ]);

      setRequests(await reqRes.json());
      setInvoices(await invRes.json());
      setFunds(await fundRes.json());
    };

    fetchAll();
  }, []);

  const pieData = {
    labels: ['Pending', 'Approved', 'Rejected'],
    datasets: [
      {
        data: [
          requests.filter(r => r.status === 'Pending').length,
          requests.filter(r => r.status === 'Approved').length,
          requests.filter(r => r.status === 'Rejected').length,
        ],
        backgroundColor: ['#ffc107', '#198754', '#dc3545'],
      },
    ],
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Employee Requests Summary', 14, 10);
    doc.autoTable({
      startY: 20,
      head: [['#', 'Name', 'Type', 'Amount', 'Status']],
      body: requests.map((r, i) => [
        i + 1,
        r.name,
        r.type,
        r.amount,
        r.status,
      ]),
    });
    doc.save('employee-request-summary.pdf');
  };

  return (
    <div className="container py-4">
      <h4 className="mb-4">📁 Admin Reports Dashboard</h4>

      {/* Top Summary Cards */}
      <Row className="mb-4 g-4">
        <Col md={4}>
          <Card className="p-3 bg-light">
            <h6>Employee Requests</h6>
            <h3>{requests.length}</h3>
            <Link to="/reports/employee-requests" className="btn btn-sm btn-outline-primary mt-2">View Report</Link>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 bg-light">
            <h6>Vendor Invoices</h6>
            <h3>{invoices.length}</h3>
            <Link to="/reports/vendor-invoices" className="btn btn-sm btn-outline-primary mt-2">View Report</Link>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 bg-light">
            <h6>Fund Allocations</h6>
            <h3>{funds.length}</h3>
            <Link to="/reports/fund-summary" className="btn btn-sm btn-outline-primary mt-2">View Report</Link>
          </Card>
        </Col>
      </Row>

      {/* Request Status Pie Chart */}
      <Row>
        <Col md={6}>
          <Card className="p-3">
            <h6>Employee Request Status</h6>
            <Pie data={pieData} />
          </Card>
        </Col>

        <Col md={6}>
          <Card className="p-3">
            <h6>Quick Export: Requests</h6>
            <div className="mb-3">
              <Button onClick={exportPDF} variant="outline-danger" className="me-2">
                Export PDF
              </Button>
              <CSVLink
                className="btn btn-outline-success"
                filename="employee-requests.csv"
                data={requests}
              >
                Export CSV
              </CSVLink>
            </div>

            <Table size="sm" striped responsive bordered>
              <thead>
                <tr>
                  <th>Name</th><th>Type</th><th>Amount</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 5).map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.type}</td>
                    <td>₹{r.amount}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminReportsDashboard;
