import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ShieldFillCheck } from 'react-bootstrap-icons';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="py-3"
      style={{
        background: 'linear-gradient(90deg, #f0faf8 0%, #e2f7f1 100%)',
        borderTop: '1px solid #b3ddd3',
        boxShadow: '0 -2px 6px rgb(32 201 147 / 0.1)',
        flexShrink: 0,
      }}
      role="contentinfo"
    >
      <Container fluid="md" className="px-3">
        <Row
          className="align-items-center text-center text-md-start"
          style={{ fontSize: '0.9rem', color: '#3c5d4f' }}
        >
          <Col xs={12} md={6} className="mb-2 mb-md-0 d-flex align-items-center justify-content-center justify-content-md-start gap-1">
            <ShieldFillCheck color="#20c997" size={20} />
            <small className="mb-0 text-muted" style={{ userSelect: 'none' }}>
              &copy; {currentYear} Bihar School Examination Board | IFMS Prototype v1.0
            </small>
          </Col>
          <Col
            xs={12}
            md={6}
            className="d-flex flex-column flex-md-row justify-content-center justify-content-md-end align-items-center gap-3"
          >
            <Link
              to="/privacy"
              className="text-muted footer-link"
              tabIndex={0}
              aria-label="Privacy Policy"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-muted footer-link"
              tabIndex={0}
              aria-label="Terms of Use"
            >
              Terms of Use
            </Link>
            <Link
              to="/contact"
              className="text-muted footer-link"
              tabIndex={0}
              aria-label="Contact Us"
            >
              Contact Us
            </Link>
          </Col>
        </Row>
      </Container>

      
    </footer>
  );
};

export default Footer;
