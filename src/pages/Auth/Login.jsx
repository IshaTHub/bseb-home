// src/pages/Auth/Login.jsx (Mock Version - No Captcha)
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./LoginComponent.css";

const Login = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Mock user database for testing
  const mockUsers = [
    {
      email: "admin@test.com",
      password: "admin123",
      userId: "USR001",
      role: "admin",
      name: "Admin User",
      department: "Administration",
      deptId: "DEPT001"
    },
    {
      email: "employee@test.com",
      password: "employee123",
      userId: "USR002",
      role: "employee",
      name: "John Employee",
      department: "Operations",
      deptId: "DEPT002"
    },
    {
      email: "vendor@test.com",
      password: "vendor123",
      userId: "USR003",
      role: "vendor",
      name: "ABC Vendor",
      department: "External",
      deptId: "DEPT003"
    },
    {
      email: "finance@test.com",
      password: "finance123",
      userId: "USR004",
      role: "finance",
      name: "Finance Officer",
      department: "Finance",
      deptId: "DEPT004"
    },
    {
      email: "auditor@test.com",
      password: "auditor123",
      userId: "USR005",
      role: "auditor",
      name: "Audit Manager",
      department: "Audit",
      deptId: "DEPT005"
    },
    {
      email: "aggregator@test.com",
      password: "aggregator123",
      userId: "USR006",
      role: "aggregator",
      name: "Data Aggregator",
      department: "Analytics",
      deptId: "DEPT006"
    },
    {
      email: "concern@test.com",
      password: "concern123",
      userId: "USR007",
      role: "concern",
      name: "Concern Officer",
      department: "Verification",
      deptId: "DEPT007"
    },
    {
      email: "inventory@test.com",
      password: "inventory123",
      userId: "USR008",
      role: "inventory",
      name: "Inventory Manager",
      department: "Stores",
      deptId: "DEPT008"
    },
    {
      email: "institution@test.com",
      password: "institution123",
      userId: "USR009",
      role: "institution",
      name: "ABC Institute",
      department: "Education",
      deptId: "DEPT009"
    },
    {
      email: "establishment@test.com",
      password: "establishment123",
      userId: "USR010",
      role: "establishment",
      name: "Establishment Officer",
      department: "HR",
      deptId: "DEPT010"
    }
  ];

  const validateForm = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email";
    }
    if (!formData.password.trim()) {
      errors.password = "Password is required";
    } else if (formData.password.length < 6) {
      errors.password = "Password too short";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (formErrors[e.target.name]) {
      setFormErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    // Simulate API delay
    setTimeout(async () => {
      try {
        // Mock authentication
        const user = mockUsers.find(
          (u) => u.email === formData.email && u.password === formData.password
        );

        if (!user) {
          throw new Error("Invalid credentials");
        }

        const userData = {
          userId: user.userId,
          email: user.email,
          role: user.role,
          name: user.name,
          department: user.department,
          deptId: user.deptId,
        };

        console.log("✅ Login Success:", userData);

        // Generate mock session ID
        const mockSessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        await login(userData, mockSessionId);

        setRetryCount(0);
        setFormData({ email: "", password: "" });
      } catch (err) {
        console.error("❌ Login failed:", err);
        setRetryCount((prev) => prev + 1);
        setFormData({ ...formData, password: "" });
        alert(err.message || "Login failed. Please check your credentials.");
      } finally {
        setLoading(false);
      }
    }, 800); // Simulate network delay
  };

  return (
    <div className="login-container-inner">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Secure Access - Testing Mode
            {retryCount > 0 && <span> • Attempt {retryCount + 1}</span>}
          </p>
        </div>

        {/* Test Credentials Helper */}
        <div style={{
          background: '#f0f8ff',
          padding: '12px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '13px'
        }}>
          <strong>🧪 Test Credentials:</strong>
          <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <div><strong>Admin:</strong> admin@test.com / admin123</div>
              <div><strong>Employee:</strong> employee@test.com / employee123</div>
              <div><strong>Vendor:</strong> vendor@test.com / vendor123</div>
              <div><strong>Finance:</strong> finance@test.com / finance123</div>
              <div><strong>Auditor:</strong> auditor@test.com / auditor123</div>
            </div>
            <div>
              <div><strong>Aggregator:</strong> aggregator@test.com / aggregator123</div>
              <div><strong>Concern:</strong> concern@test.com / concern123</div>
              <div><strong>Inventory:</strong> inventory@test.com / inventory123</div>
              <div><strong>Institution:</strong> institution@test.com / institution123</div>
              <div><strong>Establishment:</strong> establishment@test.com / establishment123</div>
            </div>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`form-input ${formErrors.email ? "error" : ""}`}
              placeholder="Enter your email"
              disabled={loading}
              autoComplete="email"
            />
            {formErrors.email && <span className="error-text">{formErrors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password *</label>
            <div className="input-container password-container">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`form-input ${formErrors.password ? "error" : ""}`}
                placeholder="Enter your password"
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
            {formErrors.password && <span className="error-text">{formErrors.password}</span>}
          </div>

          {/* CAPTCHA SECTION - COMMENTED OUT FOR TESTING */}
          {/* 
          <div className="form-group">
            <label>Security Code *</label>
            <div className="captcha-container">
              {captcha.image ? (
                <img src={captcha.image} alt="captcha" className="captcha-image" />
              ) : (
                <div className="captcha-placeholder">Loading...</div>
              )}
              <button
                type="button"
                className="captcha-refresh"
                onClick={fetchCaptcha}
                disabled={loading}
              >
                🔄
              </button>
            </div>
            <input
              type="text"
              name="captcha"
              value={formData.captcha}
              onChange={handleChange}
              className={`form-input ${formErrors.captcha ? "error" : ""}`}
              placeholder="Enter security code"
              disabled={loading}
            />
            {formErrors.captcha && <span className="error-text">{formErrors.captcha}</span>}
          </div>
          */}

          <button
            type="submit"
            className={`login-button ${loading ? "loading" : ""}`}
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In Securely"}
          </button>
        </form>

        <div style={{
          marginTop: '20px',
          padding: '10px',
          background: '#fff3cd',
          borderRadius: '6px',
          fontSize: '12px',
          textAlign: 'center'
        }}>
          ⚠️ <strong>Testing Mode:</strong> Captcha disabled. Using mock authentication.
        </div>
      </div>
    </div>
  );
};

export default Login;