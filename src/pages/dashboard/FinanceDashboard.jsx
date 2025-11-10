import React, { useEffect, useState } from "react";
import { Card, Row, Col, Table, Button, Spinner, Alert, Badge, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { ClipboardData, CashStack, ExclamationSquareFill, CheckCircleFill, XCircleFill, CreditCard2Front } from "react-bootstrap-icons";

const STATUS_COLORS = {
  "Under Finance Review": { color: "info", label: "Pending for Payment", icon: <CashStack /> },
  "Settled": { color: "success", label: "Settled", icon: <CheckCircleFill /> },
  "Inventory Acknowledged": { color: "primary", label: "Inventory Acknowledged", icon: <CreditCard2Front /> },
  "Rejected": { color: "danger", label: "Rejected", icon: <XCircleFill /> },
  "Partial": { color: "warning", label: "Partial", icon: <ExclamationSquareFill /> },
  "Full": { color: "primary", label: "Full", icon: <CheckCircleFill /> },
  // fallback: "secondary"
};

// You may want to import/define your icon mapping in future for each card or major workflow.

export default function FinanceDashboard() {
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [pendingReceipts, setPendingReceipts] = useState([]);
  const [reconciliation, setReconciliation] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      setApiError("");
      try {
        let [
          invoiceRes,
          reqRes,
          auditLogRes,
          recRes,
          fundRecRes
        ] = await Promise.all([
          fetch("http://localhost:5000/invoices"),
          fetch("http://localhost:5000/requests"),
          fetch("http://localhost:5000/auditLogs"),
          fetch("http://localhost:5000/reconciliation"),
          fetch("http://localhost:5000/fundReceipts")
        ]);
        setInvoices(await invoiceRes.json());
        setRequests(await reqRes.json());
        setAuditLogs(await auditLogRes.json());
        setReconciliation(await recRes.json());
        const receipts = await fundRecRes.json();
        setPendingReceipts(receipts.filter(r => !r.isReconciled));
      } catch (err) {
        setApiError("❌ Data Load Error: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchAll();
    // eslint-disable-next-line
  }, []);

  // Helpers
  const todayISO = new Date().toISOString().slice(0, 10);

  // Metric groups
  const financePending = invoices.filter(i => i.status === "Under Finance Review");
  const settledToday = invoices.filter(i =>
    i.status === "Settled" && (i.updatedAt?.slice(0, 10) === todayISO)
  );
  const partialPayments = invoices.filter(i => i.paymentType === "Partial");
  const fullPayments = invoices.filter(i => i.paymentType === "Full");
  const rejectedInvoices = invoices.filter(i => i.status === "Rejected");
  const disputedEmployeeClaims = requests.filter(
    r => r.auditor_status?.toLowerCase().includes("dispute")
  );
  const unreconciledReceipts = pendingReceipts;
  const erpTallyMismatches = reconciliation.filter(r => r.status === 'Mismatch');

  // Discrepancy/Audit rows
  const discrepancies = [
    ...partialPayments.map(i => ({
      type: "Vendor Invoice",
      id: i.invoiceNumber,
      status: "Partial Payment",
      color: "warning",
      amount: i.amount,
      remarks: i.remarks || i.description
    })),
    ...rejectedInvoices.map(i => ({
      type: "Vendor Invoice",
      id: i.invoiceNumber,
      status: "Rejected",
      color: "danger",
      amount: i.amount,
      remarks: i.remarks || i.description
    })),
    ...disputedEmployeeClaims.map(r => ({
      type: "Employee Claim/Req",
      id: r.name,
      status: r.auditor_status,
      color: "danger",
      amount: r.amount,
      remarks: r.auditor_remarks
    }))
  ];

  // Stat Cards
  const cards = [
    {
      label: "Pending for Payment Approval",
      count: financePending.length,
      color: "info",
      desc: "Vendor invoices waiting finance action.",
      icon: <CashStack size={24} color="#0dcaf0" />
    },
    {
      label: "Settled Today",
      count: settledToday.length,
      color: "success",
      desc: "Payments settled today.",
      icon: <CheckCircleFill size={24} color="#198754" />
    },
    {
      label: "Partial Vendor Payments",
      count: partialPayments.length,
      color: "warning",
      desc: "Invoices with part-payments.",
      icon: <ExclamationSquareFill size={24} color="#ffc107" />
    },
    {
      label: "Full Vendor Payments",
      count: fullPayments.length,
      color: "primary",
      desc: "Invoices fully paid.",
      icon: <CreditCard2Front size={24} color="#0d6efd" />
    },
    {
      label: "Rejected or Flagged",
      count: rejectedInvoices.length,
      color: "danger",
      desc: "Invoices explicitly rejected.",
      icon: <XCircleFill size={24} color="#dc3545" />
    },
    {
      label: "Disputed Employee Claims",
      count: disputedEmployeeClaims.length,
      color: "danger",
      desc: "Claims/Advances flagged by audit.",
      icon: <ExclamationSquareFill size={24} color="#dc3545" />
    },
    {
      label: "Unreconciled Receipts",
      count: unreconciledReceipts.length,
      color: "secondary",
      desc: "Fund collections not reconciled.",
      icon: <ClipboardData size={24} color="#6c757d" />
    },
    {
      label: "ERP/Tally Mismatches",
      count: erpTallyMismatches.length,
      color: "dark",
      desc: "Entries not matching.",
      icon: <XCircleFill size={24} color="#343a40" />
    }
  ];

  // UI
  if (loading)
    return (
      <section className="py-5 text-center bg-glass rounded-4 shadow-sm" style={{ minHeight: 320 }}>
        <Spinner animation="border" variant="info" className="mb-3" />
        <div className="fs-5 fw-bold text-muted">Loading finance dashboard...</div>
      </section>
    );
  if (apiError)
    return (
      <section className="container py-4"><Alert variant="danger">{apiError}</Alert></section>
    );

  return (
    <div className="container py-3">
      <h4 className="fw-bold mb-4">
        <CashStack size={24} className="me-2 text-info" />
        Finance Head Dashboard <small className="text-muted h6 ms-2">(SRS-compliant)</small>
      </h4>
      {/* Stat Cards */}
      <Row className="gx-4 gy-4 mb-3">
        {cards.map((c, idx) => (
          <Col md={3} sm={6} xs={12} key={idx}>
            <Card
              className={`h-100 border-start border-${c.color} border-4 shadow bg-gradient bg-light`}
              style={{
                borderRadius: 18,
                minHeight: 140,
                opacity: c.count === 0 ? 0.6 : 1,
                filter: c.count === 0 ? "grayscale(0.1)" : "none"
              }}
            >
              <Card.Body className="d-flex flex-column align-items-start justify-content-center pb-2">
                <span className={`text-${c.color} mb-1`}>{c.icon}</span>
                <h6 className="text-muted fw-semibold mt-1 mb-0">{c.label}</h6>
                <h2 className={`fw-bold text-${c.color} mt-1 mb-1`}>{c.count}</h2>
                <small className="text-muted">{c.desc}</small>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Discrepancy/Compliance Highlights */}
      <section className="my-4">
        <h6 className="fw-bold mb-2">Workflow Discrepancies & Audit Flags</h6>
        <Table size="sm" striped hover responsive className="rounded bg-light shadow-sm">
          <thead className="table-warning border-0">
            <tr>
              <th>#</th>
              <th>Type</th>
              <th>ID/Invoice</th>
              <th>Status</th>
              <th className="text-end">Amount</th>
              <th>Details/Remarks</th>
            </tr>
          </thead>
          <tbody>
            {discrepancies.length > 0 ? (
              discrepancies.map((row, idx) => (
                <tr key={row.id + idx}>
                  <td>{idx + 1}</td>
                  <td><Badge bg={row.color}>{row.type}</Badge></td>
                  <td>{row.id}</td>
                  <td>
                    <Badge bg={row.color}>{row.status}</Badge>
                  </td>
                  <td className="text-end">₹{row.amount?.toLocaleString() || '--'}</td>
                  <td>
                    <OverlayTrigger
                      placement="top"
                      overlay={<Tooltip>{row.remarks || '--'}</Tooltip>}
                    >
                      <span className="text-truncate d-inline-block" style={{ maxWidth: 160, cursor: (row.remarks?.length ?? 0) > 24 ? "pointer" : "default" }}>
                        {row.remarks?.length > 24 ? row.remarks.slice(0, 24) + "..." : row.remarks}
                      </span>
                    </OverlayTrigger>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6}><em>No workflow discrepancies or flagged audits.</em></td>
              </tr>
            )}
          </tbody>
        </Table>
      </section>

      {/* Immediate Pending Invoices List */}
      <section className="my-4">
        <h6 className="fw-bold mb-2">
          Pending Vendor Invoices <small className="text-muted">(Finance Review)</small>
        </h6>
        <Table size="sm" striped hover responsive className="rounded bg-light shadow-sm">
          <thead className="table-info border-0">
            <tr>
              <th>#</th>
              <th>Vendor</th>
              <th>Invoice #</th>
              <th>Department</th>
              <th className="text-end">Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {financePending.length > 0 ? (
              financePending.map((inv, idx) => (
                <tr key={inv.id}>
                  <td>{idx + 1}</td>
                  <td>{inv.vendor}</td>
                  <td>{inv.invoiceNumber}</td>
                  <td>{inv.department}</td>
                  <td className="text-end">₹{inv.amount?.toLocaleString()}</td>
                  <td>
                    <Badge bg={STATUS_COLORS[inv.status]?.color || "secondary"}>
                      {STATUS_COLORS[inv.status]?.label || inv.status}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="rounded-pill px-3"
                      onClick={() => navigate(`/finance/invoice/${inv.id}`)}
                    >
                      Review
                    </Button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7}><em>No invoices pending for finance review.</em></td>
              </tr>
            )}
          </tbody>
        </Table>
      </section>

      {/* QuickNav */}
      <div className="my-4 d-flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => navigate('/finance/reports')}
          className="fw-semibold px-3"
        >
          📄 Finance Reports &amp; Summary
        </Button>
        <Button
          variant="outline-success"
          onClick={() => navigate('/finance/logs')}
          className="fw-semibold px-3"
        >
          📜 Payment Logs
        </Button>
        <Button
          variant="info"
          onClick={() => navigate('/finance/reconciliation')}
          className="fw-semibold px-3"
        >
          🧾 Reconciliation &amp; Audit
        </Button>
      </div>
    </div>
  );
}
