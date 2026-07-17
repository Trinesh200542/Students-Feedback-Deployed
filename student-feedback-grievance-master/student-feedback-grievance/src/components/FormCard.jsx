import React from "react";
import "./FormCard.css";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";


const FormCard = ({
  title,
  description,
  buttonLabel,
  icon,
  buttonClass,
  formEffect,
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (buttonLabel === "Fill Feedback") {
      navigate("/feedback");
    } else if (buttonLabel === "Report Grievance") {
      navigate("/grievance");
    }
  };

  return (
    <motion.div
      className="form-card"
      whileInView={formEffect.animate}
      viewport={{ once: true }}
      initial={formEffect.initial}
      exit={formEffect.exit}
      whileHover={{
        transition: {
          duration: 0.25,
        },
      }}
    >
      {icon && <div className="form-icon">{icon}</div>}

      <h3>{title}</h3>
      
      <p>{description}</p>

      <button
        className={buttonClass}
        onClick={handleClick}
      >
        {buttonLabel}
      </button>
    </motion.div>
  );
};

export default FormCard;