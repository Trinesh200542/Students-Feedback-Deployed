import React from "react";
import FormCard from "./FormCard";
import "./FormsSection.css";
import { motion } from "framer-motion";

const FormsSection = () => {
  const forms = [
    {
      title: "Want to Give Feedback to your teachers?",
      description:
        "Help us improve your learning experience by sharing your honest feedback. It only takes a couple of minutes to complete. All responses are anonymous and valued. Click below and let us know how we're doing!",
      buttonLabel: "Fill Feedback",
      buttonClass: "feedback-btn",
    },
    {
      title: "Facing an issue you want to report?",
      description:
        "Help us build a better campus by sharing your grievance. Feel free to report any issue or concern you may have. Your identity stays confidential and secure. Click below to raise your concern — we're here to listen!",
      buttonLabel: "Report Grievance",
      buttonClass: "grievance-btn",
    },
  ];

  const formmEffect = {
    initial: { opacity: 0, y: 40 },

    exit: {
      opacity: 0,
      y: -40,
      transition: { duration: 0.5, delay: 0.1, type: "spring", stiffness: 100 },
    },
  };
  
  return (
  <section id="your-voice-matter" className="forms-section">
    <div className="forms-header">
      {"Your Voice Matters".split("").map((char, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, x: 20 }}
          viewport={{ once: true }}
          whileInView={{
            opacity: 1,
            x: 0,
            transition: {
              duration: 0.5,
              delay: index * 0.05,
              type: "spring",
              stiffness: 100,
            },
          }}
        >
          {char}
        </motion.span>
      ))}
    </div>

    <p className="forms-subtitle">
      Share feedback or raise concerns to help us improve your campus
      experience.
    </p>

    <div className="forms-grid">
      {forms.map((form, index) => (
        <FormCard
          key={index}
          title={form.title}
          description={form.description}
          buttonLabel={form.buttonLabel}
          buttonClass={form.buttonClass}
          formEffect={{
            ...formmEffect,
            animate: {
              opacity: 1,
              y: 0,
              transition: {
                duration: 0.5,
                delay: 0.4 + index * 0.2,
                type: "spring",
                stiffness: 100,
              },
            },
          }}
        />
      ))}
    </div>
  </section>
);

};

export default FormsSection;
