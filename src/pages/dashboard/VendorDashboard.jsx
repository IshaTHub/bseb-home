import React, { useEffect, useState } from "react";
import { Card, Col, Row, Table, Badge, Button, Spinner, Alert, Tooltip, OverlayTrigger } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FileArrowDownFill, EyeFill, PlusCircleFill, Receipt } from "react-bootstrap-icons";
import '../../assets/styles/vendorDashboard.css';

// Map statuses for color and label clarity
const STATUS_COLORS = {
  Approved: "success",
  Pending: "warning text-dark",
  "Inventory Acknowledged": "primary",
  "Under Finance Review": "info",
  Settled: "success",
  Rejected: "danger",
  Partial: "warning",
  Full: "info",
};

const STATUS_LABELS = {
  Approved: "Approved",
  Pending: "Pending",
  "Inventory Acknowledged": "Inventory Ok",
  "Under Finance Review": "Under Finance",
  Settled: "Settled",
  Rejected: "Rejected",
  Partial: "Partial Paid",
  Full: "Full Payment",
};

export default function VendorDashboard() {
  const [allInvoices, setAllInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const navigate = useNavigate();

  // TODO: Use vendorId/auth in production!
  const vendorName = "Vendor User";

  useEffect(() => {
    setLoading(true);
    setApiError("");
    fetch("http://localhost:5000/invoices")
      .then((res) => {
        if (!res.ok) throw new Error("API Error");
        return res.json();
      })
      .then((data) => {
        setAllInvoices(data.filter((inv) => inv.vendor === vendorName));
      })
      .catch((err) => {
        setApiError("Could not load invoices! Check connection or API.");
        setAllInvoices([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Stats for dashboard cards
  const total = allInvoices.length;
  const pending = allInvoices.filter(
    (inv) =>
      inv.status === "Pending" ||
      inv.status === "Under Finance Review" ||
      inv.status === "Inventory Acknowledged"
  ).length;
  const approved = allInvoices.filter((inv) => inv.status === "Approved").length;
  const rejected = allInvoices.filter((inv) => inv.status === "Rejected").length;
  const partial = allInvoices.filter((inv) => inv.paymentType === "Partial").length;
  const settled = allInvoices.filter((inv) => inv.status === "Settled").length;

  // Most recent 5 invoices, sorted by updated
  const latestFive = [...allInvoices]
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.invoiceDate) - new Date(a.updatedAt || a.invoiceDate)
    )
    .slice(0, 5);

  const formatCurrency = (num) =>
    num !== undefined && num !== null
      ? `₹${parseInt(num).toLocaleString()}`
      : "--";

  return (
    <div className="vendor-dashboard p-4" style={{ background: "linear-gradient(115deg, #ecfff7 0%, #fffbe3 100%)", minHeight: "100vh" }}>
      <Row className="align-items-center mb-4">
        <Col>
          <h4 className="mb-0 fw-bold">
            <Receipt className="me-2 text-primary" /> Welcome,
            <span className="text-success ms-2">{vendorName}</span>
          </h4>
          <div className="text-muted small">
            Track your submitted invoices, approval status, and payments in real-time.
          </div>
        </Col>
        <Col xs="auto">
          <Button
            variant="success"
            className="rounded-pill fw-bold px-4 shadow-sm"
            onClick={() => navigate("/vendor/invoice/add")}
          >
            <PlusCircleFill className="me-2" /> Upload New Invoice
          </Button>
        </Col>
      </Row>

      {apiError && <Alert variant="danger">{apiError}</Alert>}

      {/* Stat Cards */}
      <Row className="g-3 mb-4">
        {[
          { label: "Total Invoices", value: total, border: "dark", color: "dark" },
          { label: "Pending", value: pending, border: "warning", color: "warning" },
          { label: "Approved", value: approved, border: "primary", color: "success" },
          { label: "Rejected", value: rejected, border: "danger", color: "danger" },
          { label: "Partial Paid", value: partial, border: "warning", color: "warning" },
          { label: "Settled", value: settled, border: "success", color: "success" }
        ].map((stat, idx) => (
          <Col md={2} xs={6} key={stat.label}>
            <Card className={`dashboard-card border-${stat.border} border-2 text-center shadow-sm`}>
              <Card.Body>
                <div className={`fw-semibold text-${stat.color}`}>{stat.label}</div>
                <h3 className={`fw-bold mt-2 text-${stat.color}`}>{stat.value}</h3>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Recent/Actionable Invoices Table */}
      <Card className="dashboard-card mb-5 shadow-sm">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0 fw-bold">Recent Invoices</h6>
            <Button
              variant="outline-primary"
              size="sm"
              className="fw-bold"
              onClick={() => navigate("/vendor/invoices")}
            >
              View All
            </Button>
          </div>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : latestFive.length === 0 ? (
            <div className="text-secondary text-center mb-3">
              <em>No invoices yet. Click "Upload New Invoice" to get started!</em>
            </div>
          ) : (
            <Table striped hover responsive size="sm" className="transaction-table align-middle rounded">
              <thead className="bg-gradient" style={{ background: "#f8fafc" }}>
                <tr>
                  <th>#</th>
                  <th>Invoice #</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Paid</th>
                  <th>Remarks</th>
                  <th className="text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {latestFive.map((inv, idx) => (
                  <tr key={inv.id}>
                    <td>{idx + 1}</td>
                    <td>{inv.invoiceNumber}</td>
                    <td>{formatCurrency(inv.amount)}</td>
                    <td>
                      {inv.updatedAt
                        ? inv.updatedAt.slice(0, 10)
                        : inv.invoiceDate}
                    </td>
                    <td>
                      <Badge
                        bg={
                          STATUS_COLORS[inv.status] ||
                          (inv.paymentType === "Partial"
                            ? "warning text-dark"
                            : "secondary")
                        }
                      >
                        {STATUS_LABELS[inv.status] ||
                          (inv.paymentType === "Partial"
                            ? "Partial Paid"
                            : inv.status)}
                      </Badge>
                    </td>
                    <td>
                      {(inv.paymentType === "Partial" || inv.paymentType === "Full") && inv.paidAmount
                        ? (
                            <>
                              <span>{formatCurrency(inv.paidAmount)} </span>
                              <span className={`badge rounded-pill ms-1 bg-${inv.paymentType === "Partial" ? "warning" : "info"}`}>
                                {STATUS_LABELS[inv.paymentType]}
                              </span>
                            </>
                          )
                        : "--"
                      }
                    </td>
                    <td>
                      {inv.remarks
                        ? (
                            <OverlayTrigger
                              placement="top"
                              overlay={
                                <Tooltip>
                                  {inv.remarks}
                                </Tooltip>
                              }
                            >
                              <span>
                                {inv.remarks.length > 24
                                  ? `${inv.remarks.slice(0, 22)}...`
                                  : inv.remarks}
                              </span>
                            </OverlayTrigger>
                          )
                        : inv.status === "Rejected"
                          ? <span className="text-danger">Rejected by Authority</span>
                          : "--"}
                    </td>
                    <td className="text-center">
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="me-2"
                        onClick={() => navigate(`/vendor/invoice/${inv.id}`)}
                      >
                        <EyeFill /> View
                      </Button>
                      {inv.file && (
                        <a
                          href={inv.file}
                          download
                          className="btn btn-outline-success btn-sm"
                          title="Download Uploaded Invoice"
                          style={{ marginLeft: 4 }}
                        >
                          <FileArrowDownFill /> Download
                        </a>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Alert variant="info" className="mt-4 mb-0 shadow-sm text-center">
        For help with invoice uploading, payments or status queries, contact <b>finance@bsebifms.bihar.gov.in</b> or your vendor manager.
      </Alert>
    </div>
  );
}
