import React from 'react';
import { Container, Navbar, Button, Nav } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import bsebLogo from '../assets/bseb-logo.png';
import '../assets/styles/PublicHeader.css';
// ^ Customize this CSS file for extra hover/branding if you wish

const HEADER_BG =
  "linear-gradient(95deg, rgba(66, 116, 64, 0.98), #704c60a1 90%)";
const BTN_GRAD =
  "linear-gradient(90deg, #275e39ff 0%, #679b97ff 100%)";

const PublicHeader = ({
  title = "Bihar School Examination Board",
  subtitle = "Integrated Financial Management System (IFMS)"
}) => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <header>
      <Navbar
        expand="lg"
        style={{
          background: HEADER_BG,
          backdropFilter: "blur(8px)",
          minHeight: "64px",
          zIndex: 1050,
          borderBottom: "1.5px solid #e7efea",
          boxShadow: "0 6px 14px -2px rgba(67, 233, 123, 0.04)",
        }}
        fixed="top"
        className="py-0"
        role="banner"
      >
        <Container
          fluid
          className="px-3 px-md-4 d-flex align-items-center justify-content-between"
          style={{ minHeight: 60 }}
        >
          {/* Branding Left */}
          <Navbar.Brand
            as={Link}
            to="/"
            className="d-flex align-items-center gap-3 text-decoration-none"
            aria-label="Go to home page"
          >
            <img
              src={bsebLogo}
              alt="BSEB Official Logo"
              height="44"
              loading="lazy"
              className="d-inline-block rounded"
              title="BSEB Official Logo"
              style={{ boxShadow: "0 2px 10px 0 rgba(32,201,151,0.04)" }}
            />
            <div className="d-flex flex-column">
              <span className="fw-bold" style={{
                color: "#20c997",
                fontSize: "1.25rem",
                letterSpacing: 0.5,
                lineHeight: "110%",
                textShadow: "0 1px 0 #fff5"
              }}>
                {title}
              </span>
              <small className="text-muted" style={{
                fontSize: "0.85rem",
                lineHeight: "100%"
              }}>
                {subtitle}
              </small>
            </div>
          </Navbar.Brand>

          {/* Optional: Quick public links (add below if you want) */}
          {/* <Nav className="me-3 d-none d-md-flex">
            <Nav.Link as={Link} to="/about" className="text-teal fw-medium">About</Nav.Link>
            <Nav.Link as={Link} to="/privacy" className="text-teal fw-medium">Privacy</Nav.Link>
            <Nav.Link as={Link} to="/contact" className="text-teal fw-medium">Contact</Nav.Link>
          </Nav> */}

          {/* Login Button */}
          <Button
            onClick={handleLogin}
            style={{
              background: BTN_GRAD,
              border: "none",
              fontWeight: 600,
              borderRadius: 30,
              padding: "7px 30px",
              fontSize: "1.08rem",
              letterSpacing: 0.3,
              boxShadow: "0 2px 10px 0 rgba(67, 233, 123, 0.10)",
              transition: "background 0.2s",
            }}
            className="shadow-sm"
          >
            Login
          </Button>
        </Container>
      </Navbar>
    </header>
  );
};

export default PublicHeader;
