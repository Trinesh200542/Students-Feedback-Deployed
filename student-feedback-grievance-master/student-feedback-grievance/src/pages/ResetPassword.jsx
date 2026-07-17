import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import FloatingBackground from "../components/FloatingBackground/floatingbg";

const ResetPassword = () => {

  const navigate = useNavigate();
  const { token } = useParams();

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
    passwordHint: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(!error && !success) return;
    
    const timer = setTimeout(() => {
        setError("");
        setSuccess("");
    }, 4000);
    
    return () => clearTimeout(timer);
  }, [error, success]);

  const handleKeyDown = (e) => {
    if(e.key === "Enter") {
      handleSubmit(e);
    }
  };  

  const handleChange = (e) => {

    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);

    try {

      const response = await fetch(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            newPassword: formData.newPassword,
            passwordHint: formData.passwordHint,
          }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Password reset failed.");
        return;
      }
      setSuccess(data.message);

      setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1500);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (

    <div className="login-container">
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

      <form
        className="glass-card"
        onSubmit={handleSubmit}
      >

        {/* LEFT */}

        <div className="left-panel">
          <h1>Reset Password</h1>

          <p>
            Enter your new password to regain access to your account.
          </p>
        </div>

        {/* RIGHT */}

        <div className="right-panel">

          <div className="input-group">
            <label>New Password</label>

            <div className="password-wrapper">

              <input
                type={showPassword ? "text" : "password"}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter New Password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(prev => !prev)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          <div className="input-group">
            <label>Confirm Password</label>

            <div className="password-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm Password"
                  required
                />

                <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(prev => !prev)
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
              value={formData.passwordHint}
              onChange={handleChange}
              placeholder="Enter Password Hint"
              required
            />
          </div>

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading
              ? "Resetting..."
              : "Reset Password"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResetPassword;