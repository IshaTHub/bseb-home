import React, { useState, useRef, useEffect } from "react";
import { Outlet } from "react-router-dom";
import "./layout-styles/AuthLayout.css";

const AuthLayout = () => {
  const currentYear = new Date().getFullYear();
  const [currentLang, setCurrentLang] = useState("EN");
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const langDropdownRef = useRef(null);

  const languages = [
    { code: "EN", name: "English", flag: "🇬🇧" },
    { code: "HI", name: "हिंदी", flag: "🇮🇳" },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setShowLangDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectLanguage = (langCode) => {
    setCurrentLang(langCode);
    setShowLangDropdown(false);
    console.log(`Language changed to: ${langCode}`);
    // Yahan aap apna language change logic add kar sakte hain (i18n, context, etc.)
  };

  return (
    <div className="auth-layout">
      {/* Header */}
      <header className="auth-header">
        <div className="auth-header-container">
          <div className="auth-header-brand">
            <div className="auth-logo">
              <img
                src="src\assets\bseb-logo.jpg"
                alt="BSEB Logo"
                className="auth-logo-img"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML =
                    '<span style="font-size: 24px; font-weight: 700;">B</span>';
                }}
              />
            </div>
            <div className="auth-brand-text">
              <h1 className="auth-brand-title">BSEB IFMS</h1>
              <p className="auth-brand-subtitle">Bihar School Examination Board</p>
            </div>
          </div>

          <div className="auth-header-actions">
            <button className="auth-help-btn" onClick={() => alert("Help Center - Coming Soon!")}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>Help</span>
            </button>

            {/* Language Switcher with Dropdown */}
            <div className="auth-language-switcher" ref={langDropdownRef}>
              <button
                className="language-btn"
                onClick={() => setShowLangDropdown(!showLangDropdown)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                  />
                </svg>
                {currentLang}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style={{
                    width: "16px",
                    height: "16px",
                    marginLeft: "4px",
                    transform: showLangDropdown ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.3s ease",
                  }}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {showLangDropdown && (
                <div className="auth-language-dropdown">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      className={`auth-language-item ${currentLang === lang.code ? "active" : ""}`}
                      onClick={() => selectLanguage(lang.code)}
                    >
                      <span className="auth-lang-flag">{lang.flag}</span>
                      <span className="auth-lang-name">{lang.name}</span>
                      {currentLang === lang.code && <span className="auth-lang-check">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="auth-main">
        <div className="auth-main-container">
          <div className="auth-content">
            <Outlet />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="auth-header">
        <div className="auth-footer-container">
          <div className="auth-footer-content">
            <div className="auth-footer-left">
              <p className="auth-copyright">
                © {currentYear} Bihar School Examination Board. All rights reserved.
              </p>
            </div>

            <div className="auth-footer-center">
              <div className="auth-footer-links">
                <a href="/privacy" className="auth-footer-link">
                  Privacy Policy
                </a>
                <span className="auth-footer-separator">•</span>
                <a href="/terms" className="auth-footer-link">
                  Terms of Service
                </a>
                <span className="auth-footer-separator">•</span>
                <a href="/contact" className="auth-footer-link">
                  Contact Us
                </a>
              </div>
            </div>

            <div className="auth-footer-right">
              <div className="auth-social-links">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-social-link"
                  aria-label="Twitter"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-social-link"
                  aria-label="Facebook"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="auth-social-link"
                  aria-label="LinkedIn"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="auth-footer-bottom">
            <div className="auth-security-badge">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
              Secure & Encrypted Connection
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AuthLayout;
