import React, { useState, useEffect } from "react";
import { replace, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";

import FloatingBackground from "../../../components/FloatingBackground/floatingbg";
import { motion } from "framer-motion";
import "./changepass.css";

const ChangePassword = () => {
    const navigate = useNavigate();
    const { currentUser, logout } = useAuth();

    const [formData, setFormData] = useState({
        newPassword: "",
        confirmPassword: "",
        passwordHint: "",
    });

    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const token= localStorage.getItem("token");

    useEffect(() => {
        if(!error && !success) return;

        const timer = setTimeout(() => {
            setError("");
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [error, success]);

    useEffect(() => {
      const handlePopState = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", {
          replace: true,
        });
      };

      window.addEventListener(
        "popstate",
        handlePopState
      );

      return () => {
        window.removeEventListener(
          "popstate",
          handlePopState
        );
      };
    }, [navigate]);

    const handleKeyDown = (e) => {
        if(e.key === "Enter") {
            handleSubmit(e);
        }
    };  


    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.newPassword ||
      !formData.confirmPassword ||
      !formData.passwordHint
    ) {
      setError("Please fill all fields");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/change-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            id: currentUser?.id,
            newPassword: formData.newPassword,
            passwordHint: formData.passwordHint,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to change password");
        return;
      }

      setSuccess("Password changed successfully!");

      setTimeout(() => {
        logout();

        window.location.replace("/login");
        // navigate("/login", { replace: true });
      }, 1500);

    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-container" onKeyDown={handleKeyDown}>
      <FloatingBackground />
      {/* Alerts */}
      <div className="alert-container">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}
      </div>

      <form
        className="glass-card"
        onSubmit={handleSubmit}
      >
        {/* Left Panel */}
        <div className="left-panel">
          {/* <div className="panel-icon">
            <FaShieldAlt />
          </div> */}

          <h1>First Login Setup</h1>

          <p>
            For security reasons, you must change your
            temporary password before continuing.
          </p>

          <div className="security-tips">
            <h3>Password Tips</h3>

            <ul>
              <li>Use at least 8 characters</li>
              <li>Mix letters and numbers</li>
              <li>Avoid personal information</li>
              <li>Create a memorable password hint</li>
            </ul>
          </div>
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          <div className="form-header">
            <h2>Create New Password</h2>
            <p>Secure your account before proceeding.</p>
          </div>

          <div className="input-group">
            <label>New Password</label>

            <div className="password-wrapper">
              <input
                type={
                  showNewPassword
                    ? "text"
                    : "password"
                }
                name="newPassword"
                placeholder="Enter new password"
                value={formData.newPassword}
                onChange={handleChange}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowNewPassword(
                    !showNewPassword
                  )
                }
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>Confirm Password</label>

            <div className="password-wrapper">
              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>Password Hint</label>

            <input
              type="text"
              name="passwordHint"
              placeholder="Something only you can understand"
              value={formData.passwordHint}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="change-password-btn"
            disabled={loading}
          >
            {loading
              ? "Updating..."
              : "Change Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;