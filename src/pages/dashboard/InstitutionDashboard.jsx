// src/pages/institution/InstitutionDashboard.jsx

import React, { useEffect, useState } from "react";
import { Card, Button, Row, Col, Badge, Table, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const currentFY = "2025-26";

const STATUS_COLORS = {
  approved: "success",
  pending: "warning text-dark",
  rejected: "danger",
  correction: "info",
  disputed: "danger",
  processed: "primary"
};

const STATUS_LABELS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
  correction: "Correction Needed",
  disputed: "Audit Dispute",
  processed: "Processed"
};

export default function InstitutionDashboard() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [latest, setLatest] = useState(null);

  const [feeUploads, setFeeUploads] = useState([]);
  const [feeReceipts, setFeeReceipts] = useState([]);
  const [unlinkedStudents, setUnlinkedStudents] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/grantRequests")
      .then((res) => {
        const data = res.data || [];
        setRequests(data);
        const sorted = [...data].sort(
          (a, b) => new Date(b.submissionDate) - new Date(a.submissionDate)
        );
        if (sorted.length > 0) setLatest(sorted[0]);
        setLoading(false);
      })
      .catch(() => {
        setApiError("Failed to load grant requests. Check API or connection!");
        setLoading(false);
      });

    fetchFeeData();
    //eslint-disable-next-line
  }, []);

  const fetchFeeData = async () => {
    try {
      const [uploadRes, receiptRes] = await Promise.all([
        axios.get("http://localhost:5000/studentFeeUploads"),
        axios.get("http://localhost:5000/fundReceipts"),
      ]);
      setFeeUploads(uploadRes.data || []);
      setFeeReceipts(receiptRes.data || []);

      const reconciledRegNos = receiptRes.data.flatMap((r) =>
        (r.students || []).map((s) => s.registrationNo)
      );

      const uploadedStudents = uploadRes.data.flatMap((upload) =>
        (upload.students || []).map(student => ({
          ...student,
          institutionCode: upload.institutionCode,
          uploadDate: upload.uploadDate
        }))
      );

      const unlinked = uploadedStudents.filter(
        (s) =>
          s.paymentStatus === "Paid" &&
          !reconciledRegNos.includes(s.registrationNo)
      );
      setUnlinkedStudents(unlinked);
    } catch (err) {
      console.error("Error fetching student uploads or receipts", err);
    }
  };

  const countByStatus = (status) =>
    requests.filter((r) => (r.status || "").toLowerCase() === status).length;

  const correctionCount = requests.filter((r) =>
    (r.status || "").toLowerCase().includes("correction")
  ).length;
  const disputedCount = requests.filter((r) =>
    (r.remarks || "").toLowerCase().includes("dispute")
  ).length;
  const pendingCount = requests.filter((r) =>
    ["pending", "correction"].includes((r.status || "").toLowerCase())
  ).length;
  const rejectedCount = countByStatus("rejected");
  const approvedCount = countByStatus("approved");

  const latestFive = [...requests]
    .sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
    .slice(0, 5);

  const allStudents = feeUploads.flatMap((f) => f.students || []);
  const totalPaid = allStudents
    .filter((s) => s.paymentStatus === "Paid")
    .reduce((sum, s) => sum + Number(s.amount || 0), 0);

  const fundReceiptStudentRegs = feeReceipts.flatMap((fr) =>
    (fr.students || []).map((s) => s.registrationNo)
  );

  const reconciledStudents = allStudents.filter(
    (s) =>
      s.paymentStatus === "Paid" &&
      (s.reconciled === true ||
        fundReceiptStudentRegs.includes(s.registrationNo))
  );

  const reconciledCount = reconciledStudents.length;
  const unreconciledCount =
    allStudents.filter((s) => s.paymentStatus === "Paid").length -
    reconciledCount;

  const matchFundReceipt = (upload) => {
    return (
      feeReceipts.find(
        (fr) =>
          fr.institutionCode === upload.institutionCode &&
          (Array.isArray(fr.students) ? fr.students : []).some((stu) =>
            (upload.students || []).some(
              (su) => stu.registrationNo === su.registrationNo
            )
          )
      ) || {}
    );
  };

  return (
    <div className="p-4">
      <h4 className="mb-4 fw-bold">🏛 Institution Dashboard</h4>
      {apiError && <Alert variant="danger">{apiError}</Alert>}

      {/* Stat Cards: Grants */}
      <Row className="mb-4 g-3">
        <Col md={2}>
          <Card className="shadow border-info">
            <Card.Body>
              <h6>Fiscal Year</h6>
              <h5>
                <Badge bg="info">{currentFY}</Badge>
              </h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow border-primary">
            <Card.Body>
              <h6>Total Requests</h6>
              <h5>{requests.length}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow border-success">
            <Card.Body>
              <h6>Approved</h6>
              <h5 className="text-success">{approvedCount}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow border-warning">
            <Card.Body>
              <h6>Pending/In Process</h6>
              <h5 className="text-warning">{pendingCount}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow border-info">
            <Card.Body>
              <h6>Correction Needed</h6>
              <h5 className="text-info">{correctionCount}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow border-danger">
            <Card.Body>
              <h6>Rejected/Disputed</h6>
              <h5 className="text-danger">{rejectedCount + disputedCount}</h5>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Latest Grant Request */}
      <Card className="mb-4 shadow-sm">
        <Card.Header className="bg-primary text-white">
          📄 Latest Submitted Request
        </Card.Header>
        <Card.Body>
          {loading ? (
            <span>Loading...</span>
          ) : latest ? (
            <>
              <Row>
                <Col md={4}>
                  <strong>Type:</strong> {latest.grantType}
                  <br />
                  <strong>Amount:</strong> ₹
                  {Number(latest.requestedAmount || 0).toLocaleString()}
                </Col>
                <Col md={4}>
                  <strong>Status:</strong>
                  <Badge
                    className="ms-2"
                    bg={STATUS_COLORS[latest.status] || "secondary"}
                  >
                    {STATUS_LABELS[latest.status] || latest.status?.toUpperCase()}
                  </Badge>
                  <br />
                  {latest.remarks && (
                    <span>
                      <strong>Remarks:</strong> {latest.remarks}
                    </span>
                  )}
                </Col>
                <Col md={4}>
                  <strong>Submitted:</strong> {latest.submissionDate}
                  <br />
                  {latest.supportingDoc && (
                    <a
                      href={`/uploads/${latest.supportingDoc}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-link btn-sm p-0"
                    >
                      📎 Document
                    </a>
                  )}
                </Col>
              </Row>
            </>
          ) : (
            <span className="text-muted">No requests submitted yet.</span>
          )}
        </Card.Body>
      </Card>

      {/* Recent Requests Table */}
      <Card className="mb-4">
        <Card.Header as="h6" className="bg-light border-bottom">
          Recent Grant Requests
        </Card.Header>
        <Card.Body className="p-2">
          <Table responsive size="sm" striped bordered hover>
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {latestFive.length ? (
                latestFive.map((req, idx) => (
                  <tr key={req.id}>
                    <td>{idx + 1}</td>
                    <td>{req.submissionDate}</td>
                    <td>{req.grantType}</td>
                    <td>₹{Number(req.requestedAmount || 0).toLocaleString()}</td>
                    <td>
                      <Badge bg={STATUS_COLORS[req.status] || "secondary"}>
                        {STATUS_LABELS[req.status] || req.status?.toUpperCase()}
                      </Badge>
                    </td>
                    <td>{req.remarks || <span className="text-muted">—</span>}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center">
                    No requests on record.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Quick Actions */}
      <Row className="mt-3">
        <Col md={4}>
          <Button className="w-100" variant="success" onClick={() => navigate("/institution/request-grant")}>
            ➕ Submit New Grant Request
          </Button>
        </Col>
        <Col md={4}>
          <Button className="w-100" variant="outline-primary" onClick={() => navigate("/institution/my-requests")}>
            📋 View My Requests
          </Button>
        </Col>
        <Col md={4}>
          <Button className="w-100" variant="outline-secondary" onClick={() => navigate("/institution/help-guidelines")}>
            🛈 Grant Guidelines/FAQ
          </Button>
        </Col>
      </Row>

      {/* Fee Reconciliation Stats */}
      <Row className="mt-4 g-3">
        <Col md={3}>
          <Card className="shadow-sm border-secondary">
            <Card.Body>
              <h6>Total Fee Uploads</h6>
              <h5>{feeUploads.length}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-success">
            <Card.Body>
              <h6>Total Amount Paid</h6>
              <h5 className="text-success">₹{totalPaid.toLocaleString()}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-primary">
            <Card.Body>
              <h6>Reconciled Students</h6>
              <h5 className="text-primary">{reconciledCount}</h5>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-danger">
            <Card.Body>
              <h6>Unreconciled</h6>
              <h5 className="text-danger">{unreconciledCount}</h5>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Unlinked Paid Students Table */}
      {unlinkedStudents.length > 0 && (
        <Card className="mb-4 border-warning mt-4">
          <Card.Header className="bg-warning text-dark">
            🔗 Unlinked Student Payments (Paid but not Transferred/Reconciled)
          </Card.Header>
          <Card.Body className="p-2">
            <Table size="sm" responsive bordered>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Institution</th>
                  <th>Student</th>
                  <th>Reg. No.</th>
                  <th>Amount</th>
                  <th>Upload Date</th>
                </tr>
              </thead>
              <tbody>
                {unlinkedStudents.map((stu, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td>{stu.institutionCode}</td>
                    <td>{stu.name}</td>
                    <td>{stu.registrationNo}</td>
                    <td>₹{Number(stu.amount || 0).toLocaleString()}</td>
                    <td>{stu.uploadDate}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Batchwise Reconciliation Table */}
      <Card className="mb-4 mt-4">
        <Card.Header as="h6" className="bg-light border-bottom">
          Fee Collection & Reconciliation Status (SRS Flowchart Trace)
        </Card.Header>
        <Card.Body className="p-2">
          <Table responsive size="sm" striped bordered>
            <thead>
              <tr>
                <th>Batch/Upload ID</th>
                <th>Institution</th>
                <th>Date</th>
                <th>Paid</th>
                <th>Reconciled</th>
                <th>Pending</th>
                <th>Fund Receipt Status</th>
              </tr>
            </thead>
            <tbody>
              {feeUploads.map((upload) => {
                const paid = (upload.students || []).filter(s => s.paymentStatus === "Paid").length;
                const reconciled = (upload.students || []).filter(s => s.reconciled === true).length;
                const pending = paid - reconciled;
                const fr = matchFundReceipt(upload);
                return (
                  <tr key={upload.id}>
                    <td>{upload.id}</td>
                    <td>{upload.institutionCode}</td>
                    <td>{upload.uploadDate}</td>
                    <td>{paid}</td>
                    <td>{reconciled}</td>
                    <td>{pending}</td>
                    <td>
                      {fr.id ? (
                        <Badge bg={
                          fr.status === "Reconciled"
                            ? "success"
                            : fr.status === "Received"
                            ? "warning text-dark"
                            : "info"
                        }>
                          {fr.status}
                        </Badge>
                      ) : (
                        <Badge bg="secondary">No Receipt</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );
}
