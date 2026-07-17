import { useNavigate } from "react-router-dom";
import { FaAngleLeft, FaExclamationTriangle, FaHome } from "react-icons/fa";
import FloatingBackground from "../components/FloatingBackground/floatingbg";
import { useEffect, useState } from "react";

import "./PageNotFound.css";

export default function PageNotFound() {

  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [answer, setAnswer] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowModal(true);
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const handleNo = () => {
    setAnswer("no");
  };

  const handleReturn = () => {
    if (window.history.length > 1) {
        navigate(-1);
    } else {
        navigate("/login");
    }
  };

  return (
    <div className="notfound-container">
      <FloatingBackground />

      <div className="notfound-card">
        <div className="error-icon">
          <FaExclamationTriangle />
        </div>

        <h1 className="error-code">404</h1>

        <h2>הדף לא נמצא</h2>

        <p>
          הדף שאתה מחפש אינו קיים, הועבר,
          או שהכתובת (URL) שגויה.
        </p>

        <button
          className="home-btn"
          onClick={handleReturn}
        >
          <FaAngleLeft />
          <span>לַחֲזוֹר</span>
        </button>
      </div>
      {showModal && (
        <div className="easter-egg-overlay">
          <div className="easter-egg-modal">

            {answer === null ? (
              <>
                <h3>🤔 Can you understand this?</h3>
            
                <div className="modal-buttons">
                  <button
                    className="no-btn"
                    onClick={handleNo}
                  >
                    No
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3>
                  {answer === "yes"
                    ? "😉 Well, you language is set to Hebrew then."
                    : "😂 Exactly! That's how I feel about that URL too..."}
                </h3>
                  
                <button
                  className="home-btn"
                  onClick={handleReturn}
                >
                  <FaHome />
                  <span>Return</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}