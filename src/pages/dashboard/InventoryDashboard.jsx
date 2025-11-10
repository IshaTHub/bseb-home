import React, { useEffect, useState } from "react";
import { Card, Row, Col, Container, Spinner, Table, Badge, Alert, Button } from "react-bootstrap";

const STATUS_COLORS = {
  "Inventory Acknowledged": "success",
  "Settled": "primary",
  "Rejected": "danger",
  "Partial": "warning",
  "Full": "info"
};

export default function InventoryDashboard() {
  const [allInvoices, setAllInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Get live, all-inventory-relevant invoices
  useEffect(() => {
    setLoading(true);
    setApiError("");
    fetch("http://localhost:5000/invoices")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data) => {
        setAllInvoices(data || []);
      })
      .catch((err) => {
        setApiError("Could not load invoices! Check connection or API.");
        setAllInvoices([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // Inventory-centric groupings
  const acknowledged = allInvoices.filter((inv) => inv.status === "Inventory Acknowledged");
  const pending = allInvoices.filter(
    (inv) =>
      (inv.status === "Settled" && !inv.inventoryRemarks) // Waiting for inventory team
      || inv.status === "Pending"
  );
  const rejected = allInvoices.filter((inv) => inv.status === "Rejected");
  const partial = allInvoices.filter((inv) => inv.paymentType === "Partial");
  const total = acknowledged.length + pending.length + rejected.length + partial.length;

  // Recent 5 in queue (any status relevant to inventory)
  const latestFive = [...allInvoices]
    .filter(
      (inv) =>
        ["Inventory Acknowledged", "Settled", "Rejected", "Partial"].includes(inv.status) ||
        inv.paymentType === "Partial"
    )
    .sort((a, b) => new Date(b.updatedAt || b.inventoryUpdatedAt) - new Date(a.updatedAt || a.inventoryUpdatedAt))
    .slice(0, 5);

  return (
    <Container className="py-4">
      <h4 className="mb-4 fw-bold">📦 Inventory Department Dashboard</h4>
      {apiError && <Alert variant="danger">{apiError}</Alert>}

      {/* Stat Cards */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="border-start border-dark border-4 shadow-sm">
            <Card.Body>
              <h6>Total Relevant Invoices</h6>
              <h3 className="fw-bold">{total}</h3>
              <small className="text-muted">All requiring inventory action</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-start border-success border-4 shadow-sm">
            <Card.Body>
              <h6>Acknowledged</h6>
              <h3 className="fw-bold text-success">{acknowledged.length}</h3>
              <small className="text-muted">Done by inventory</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-start border-warning border-4 shadow-sm">
            <Card.Body>
              <h6>Pending Confirmation</h6>
              <h3 className="fw-bold text-warning">{pending.length}</h3>
              <small className="text-muted">Awaiting acknowledgement</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-start border-danger border-4 shadow-sm">
            <Card.Body>
              <h6>Rejected/Flagged</h6>
              <h3 className="fw-bold text-danger">{rejected.length}</h3>
              <small className="text-muted">Rejected by workflow</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Discrepancy Block */}
      <Card className="mb-4">
        <Card.Header className="bg-light border-bottom fw-bold">🔎 Workflow Alerts & Discrepancies</Card.Header>
        <Card.Body className="p-2">
          <Table responsive bordered size="sm" hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice #</th>
                <th>Vendor</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Remarks</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rejected.concat(partial).length > 0 ? (
                [...rejected, ...partial].map((inv, idx) => (
                  <tr key={inv.id}>
                    <td>{idx + 1}</td>
                    <td>{inv.invoiceNumber}</td>
                    <td>{inv.vendor}</td>
                    <td>
                      <Badge bg={STATUS_COLORS[inv.status] || "secondary"}>
                        {inv.status === "Partial" ? "Partial Paid" : inv.status}
                      </Badge>
                    </td>
                    <td>₹{inv.amount?.toLocaleString()}</td>
                    <td>{inv.remarks || inv.inventoryRemarks || "--"}</td>
                    <td>
                      {inv.updatedAt ? inv.updatedAt.slice(0, 10) : "--"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center">
                    No inventory-level discrepancy or rejection found.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Latest Action Queue Table */}
      <Card className="mb-4">
        <Card.Header className="bg-primary text-white fw-bold">Recent Inventory Invoices</Card.Header>
        <Card.Body className="p-2">
          {loading ? (
            <Spinner animation="border" />
          ) : (
            <Table responsive hover striped size="sm">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Invoice #</th>
                  <th>Vendor</th>
                  <th>Dept</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th>Inventory Remark</th>
                </tr>
              </thead>
              <tbody>
                {latestFive.length ? (
                  latestFive.map((inv, idx) => (
                    <tr key={inv.id}>
                      <td>{idx + 1}</td>
                      <td>{inv.invoiceNumber}</td>
                      <td>{inv.vendor}</td>
                      <td>{inv.department}</td>
                      <td>
                        <Badge bg={STATUS_COLORS[inv.status] || "secondary"}>
                          {inv.status}
                        </Badge>
                      </td>
                      <td>₹{inv.amount?.toLocaleString()}</td>
                      <td>{inv.inventoryRemarks || <span className="text-muted">—</span>}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center">
                      No inventory records in queue.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
