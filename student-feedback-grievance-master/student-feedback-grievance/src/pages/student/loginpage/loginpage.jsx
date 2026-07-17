import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import Select, {components} from "react-select";
import { 
  FaChevronRight } from "react-icons/fa";
  
import FloatingBackground from "../../../components/FloatingBackground/floatingbg";
import "./loginpage.css";

const LoginPage = () => {
  console.log("Hey! Why are you here? You sneaky fellow!")
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    id: "",
    password: "",
    role: "student",
  });

  const roleOptions = [
    {value: "student", label: "Student"},
    {value: "faculty", label: "Faculty"},
    {value: "admin", label: "Admin"},
  ];

  const DropdownIndicator = (props) => (
    <components.DropdownIndicator {...props}>
      <FaChevronRight size={12} />
    </components.DropdownIndicator>
  );

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [passwordHint, setPasswordHint] = useState("");
  const [showPasswordHint, setShowPasswordHint] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if(!error && !success) return;

    const timer = setTimeout(() => {
        setError("");
        setSuccess("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [error, success]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleKeyDown = (e) => {
    if(e.key === "Enter") {
      handleSubmit(e);
    }
  };  

  const getPasswordHint = async () => {
    if (!formData.id.trim()) {
      setError("Enter your registered number first");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/auth/password-hint/${formData.id}/${formData.role}`
      );

      const data = await response.json();

      if (response.ok) {
        setPasswordHint(data.hint);
        setShowPasswordHint(true);
      } else {
        setError(data.error || "Could not get password hint");
      }
    } catch (err) {
      setError("Error getting password hint");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Login failed");
        return;
      }

      login(data.user, data.token);

      setSuccess("Login successful!");

      //First-time login
      // if(data.user.role==="student" && data.user?.isFirstLogin) {
      //   navigate("/change-password");
      //   return;
      // };

      // setTimeout(() => {
      //   redirectByRole(data.user.role);
      // }, 800);

      const destination =
        data.user.role === "student" && data.user?.isFirstLogin
        ? "/change-password"
        : data.user.role === "student"
        ? "/home"
        : data.user.role === "faculty"
        ? "/faculty/performance"
        : "/admin/dashboard";

      setTimeout(() => {
        navigate(destination, {
          replace: true,
        });
      }, 800);
    } catch (err) {
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="login-container" onKeyDown={handleKeyDown}>
      <FloatingBackground />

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

      <form className="glass-card" onSubmit={handleSubmit}>
        {/* LEFT PANEL */}
        <div className="left-panel" id="card">
          <h1>Grievance & Feedback Portal</h1>

          <p>
            Department of Computer Science and Engineering
          </p>

          <div className="role-section">
            <label>User Type</label>
            
            <Select 
              className="glass-select"
              classNamePrefix="glass"
              components={{
                DropdownIndicator,
                IndicatorSeparator: () => null,
              }}

              options={roleOptions}

              value={roleOptions.find(
                option => option.value === formData.role
              )}

              onChange={(selected) =>
                setFormData(prev => ({
                  ...prev,
                  role: selected.value
                }))
              }
              isSearchable = {false}
              menuPlacement="top"
            />
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="right-panel">
          <div className="input-group">
            <label>Registered Number</label>

            <input
              type="text"
              name="id"
              value={formData.id}
              placeholder="Enter registered number"
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                placeholder="Enter password"
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
              <div className="forgot-password-section">
              <Link
                to="/forgot-password"
                className="forgot-password-link"
                data-hover="Huh? Again?!"
              >
                Forgot Password?
              </Link>
            </div>
          </div>

          <div className="hint-section">
            <button
              type="button"
              className="hint-btn"
              onClick={getPasswordHint}
            >
              Get Password Hint
            </button>

            {showPasswordHint && passwordHint && (
              <div className="hint-box">
                {passwordHint}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="login-btn"
          >
            Log In
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoginPage;