import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./forgotpass.css";
import FloatingBackground from "../components/FloatingBackground/floatingbg";


const ForgotPage = () => {

    const [registeredId, setRegisteredId] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

    //change this
    // const handleSubmit = async (e) => {
    //   //send password-reset-link to the email associated with the Student schema, valid only for 10mins
    //   //after successful reset, send them to login page
    //     e.preventDefault();

    //     setError("");
    //     setSuccess("");

    //     try {
    //       const response = await fetch(
    //         "http://localhost:5000/api/auth/login",
    //         {
    //           method: "POST",
    //           headers: {
    //             "Content-Type": "application/json",
    //           },
    //         //   body: JSON.stringify(formData),
    //         }
    //       );

    //       const data = await response.json();

    //       if (!response.ok) {
    //         setError(data.error || "Login failed");
    //         return;
    //       }

    //     //   login(data.user, data.token);

    //       setSuccess("Login successful!");

    //       const destination =
    //         data.user.role === "student" && data.user?.isFirstLogin
    //         ? "/change-password"
    //         : data.user.role === "student"
    //         ? "/home"
    //         : data.user.role === "faculty"
    //         ? "/faculty/performance"
    //         : "/admin/dashboard";

    //     //   setTimeout(() => {
    //     //     navigate(destination, {
    //     //       replace: true,
    //     //     });
    //     //   }, 800);
    //     } catch (err) {
    //       setError("Network error. Please try again.");
    //     }
    // };

    const handleSubmit = async (e) => {

      e.preventDefault();

      setError("");
      setSuccess("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/forgot-password",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: registeredId,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Unable to send reset link.");
          return;
        }

        setSuccess(
          "Password reset link has been sent to your registered email. The link is valid for 10 minutes."
        );

        setRegisteredId("");

      } catch (err) {
        setError("Network error. Please try again.");
      }
    };


    // modify this, keep styling.
    return(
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
            
                  <form
        className="glass-card"
        onSubmit={handleSubmit}
      >

        {/* LEFT PANEL */}

        <div className="left-panel">

          <h1>Forgot Password</h1>

          <p>
            Enter your registered number to receive a password reset link.
          </p>

        </div>

        {/* RIGHT PANEL */}

        <div className="right-panel">

          <div className="input-group">

            <label>Registered Number</label>

            <input
              type="text"
              placeholder="Enter registered number"
              value={registeredId}
              onChange={(e) =>
                setRegisteredId(e.target.value)
              }
              required
            />

          </div>

          <button
            type="submit"
            className="login-btn"
          >
            Send Reset Link
          </button>

          <div
            className="forgot-password-section"
            style={{ marginTop: "20px" }}
          >
            <Link
              to="/login"
              className="forgot-password-link"
              data-hover="What? How did you recall?"
            >
              ← Back to Login
            </Link>
          </div>

        </div>

      </form>

        </div>

    );

};

export default ForgotPage;