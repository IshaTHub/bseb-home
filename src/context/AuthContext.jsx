// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ApiClient, { setSessionId } from "../services/ApiClient";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedSessionId = localStorage.getItem("sessionId");

    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);

        // 👇 restore session globally (important!)
        if (savedSessionId) {
          setSessionId(savedSessionId);
        }
      } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("sessionId");
      }
    }
    setLoading(false);
  }, []);

  const login = async (userData, sessionIdValue) => {
    try {
      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));

      // 👇 store session globally + persist in localStorage
      if (sessionIdValue) {
        setSessionId(sessionIdValue);
        localStorage.setItem("sessionId", sessionIdValue);
      }

      navigate("/dashboard", { replace: true });
      return { success: true };
    } catch (error) {
      console.error("Login state update failed:", error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await ApiClient.post("/Auth/logout");
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      setUser(null);
      localStorage.removeItem("user");
      localStorage.removeItem("sessionId");
      setSessionId(null);
      navigate("/login", { replace: true });
    }
  };

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
