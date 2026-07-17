// import React from "react";
// import StatsCard from "./StatsCard";
// import "./GreetingSection.css";
// import { FaList, FaCheck, FaUserCheck, FaGraduationCap, FaCalendar, FaUsers, FaClipboardCheck } from "react-icons/fa";
// import { AnimatePresence, motion } from "framer-motion";
// import { useAuth } from "../contexts/AuthContext";

// const GreetingSection = () => {
//   const { currentUser } = useAuth();
  
//   // Default stats for all users
//   const defaultStats = [
//     {
//       icon: <FaList />,
//       label: "Total Grievances:",
//       value: 56,
//     },
//     {
//       icon: <FaCheck />,
//       label: "Grievances Resolved:",
//       value: 24,
//     },
//     {
//       icon: <FaUserCheck />,
//       label: "Grievances Resolved:",
//       value: 47,
//     },
//   ];

//   // Student-specific stats
//   const studentStats = [
//     {
//       icon: <FaGraduationCap />,
//       label: "Current Semester:",
//       value: currentUser?.current_semester || "N/A",
//     },
//     {
//       icon: <FaUsers />,
//       label: "Batch:",
//       value: currentUser?.batch || "N/A",
//     },
//     {
//       icon: <FaCalendar />,
//       label: "Joined Year:",
//       value: currentUser?.joined_year || "N/A",
//     },
//     {
//       icon: <FaClipboardCheck />,
//       label: "Feedback Status:",
//       value: currentUser?.isFeedbackGiven ? "Completed" : "Pending",
//     },
//   ];

//   // Choose stats based on user role
//   const stats = currentUser?.role === "student" ? studentStats : defaultStats;

//   const greeting = `Hello ${currentUser?.name},`;

//   const hoverEffect = {
//     initial: { scale: 1 },
//     whileHover: { scale: 1.05 },
//   };

//   return (
//     <section className="greeting-section">
//       <div className="greeting-bg" />
//       <div className="greeting-content">
//         <div className="head-typo">
//           <h1>
//             <AnimatePresence>
//               {greeting.split("").map((char, index) => (
//                 <motion.span
//                   key={index}
//                   initial={{ opacity: 0, x: 20 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   transition={{ duration: 0.5, delay: index * 0.1 }}
//                   exit={{ opacity: 0, x: -20 }}
//                 >
//                   {char}
//                 </motion.span>
//               ))}
//             </AnimatePresence>
//           </h1>
//           <p>
//             {currentUser?.role === "student" 
//               ? `Welcome to Semester ${currentUser?.current_semester}, Batch ${currentUser?.batch}`
//               : "Manage Your Grievances with ease"
//             }
//           </p>
//         </div>
//         <div className="stats-row">
//           {stats.map((stat, index) => (
//             <motion.div
//               key={stat.label}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.5, delay: index * 0.4 }}
//             >
//               <StatsCard {...stat} hoverEffect={hoverEffect} />
//             </motion.div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// };

// export default GreetingSection;


import React, {useState, useEffect} from "react";
import StatsCard from "./StatsCard";
import FormCard from "./FormCard";
import "./GreetingSection.css";

import {
  FaList,
  FaCheck,
  FaUserCheck,
  FaGraduationCap,
  FaCalendar,
  FaCodeBranch,
  FaClipboardCheck,
} from "react-icons/fa";

import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import { getAcademicYear } from "../utils/getAcademicYear";

const GreetingSection = () => {
  const { currentUser } = useAuth();

  const [deadlineText, setDeadlineText] =
  useState({date: "Loading...", status: "",});

  const defaultStats = [
    {
      icon: <FaList />,
      label: "Total Grievances",
      value: 56,
    },
    {
      icon: <FaCheck />,
      label: "Resolved",
      value: 24,
    },
    {
      icon: <FaUserCheck />,
      label: "Processed",
      value: 47,
    },
  ];

  // var feedbackStatus = "";
  // if(deadlineText.match("Not Scheduled")){
  //     feedbackStatus = "Not Assigned";
  // }      
  // else if(deadlineText.match("Closed")){
  //   if(currentUser.isFeedbackGiven)
  //     feedbackStatus = "Completed";
  //   else
  //     feedbackStatus = "Incomplete";
  // }
  // else{
  //   if(!currentUser.isFeedbackGiven)
  //     feedbackStatus = "Pending";
  // }

  // Set Feedback Status
  const getFeedbackStatus = (deadlineText, currentUser) => {
    if (/Not Scheduled/.test(deadlineText.date)) {
      return "Not Assigned";
    }

    if (/Closed/.test(deadlineText.date)) {
      return currentUser.isFeedbackGiven ? "Completed" : "Incomplete";
    }

    return !currentUser.isFeedbackGiven ? "Pending" : "Completed";
  };

  const feedbackStatus = getFeedbackStatus(deadlineText, currentUser);


  const studentStats = [
    {
      icon: <FaGraduationCap />,
      label: "Program",
      value: currentUser?.program || "N/A",
      subValue: "",
    },
    {
      icon: <FaCodeBranch />,
      label: "Branch",
      value: currentUser?.branch || "N/A",
      subValue: "",
    },
    {
      icon: <FaClipboardCheck />,
      label: "Feedback Status",
      value: feedbackStatus,
      subValue: "",
    },
    {
      icon: <FaCalendar />,
      label: "Feedback Deadline",
      value: deadlineText.date,
      subValue: deadlineText.status,
    },
  ];

  useEffect(() => {
  if (
    currentUser?.role !== "student"
  )
    return;

  const fetchDeadline = async () => {
    try {
      const token =
        localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/feedback-deadline/student/${getAcademicYear()}/${currentUser.program}/${currentUser.current_semester}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        setDeadlineText({
          date: "Not Scheduled",
          status: "",
        });
        return;
      }

      const data =
        await response.json();

      const deadline = new Date(
        data.deadline
      );

      const now = new Date();

      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dueDate = new Date(deadline.getFullYear(), deadline.getMonth(), deadline.getDate());


      if (now > deadline) {
        setDeadlineText({
          date: "Closed",
          status: "",
        });
      } else {
        const daysLeft = Math.round(
        (dueDate - today) / (1000 * 60 * 60 * 24)
      );

          const dateText = deadline.toLocaleDateString("en-IN");

          let remainingText = "";

          if (daysLeft === 0) {
            remainingText = "Today";
          } else if (daysLeft === 1) {
            remainingText = "1 day left";
          } else {
            remainingText = "";
          }

          setDeadlineText({
            date: dateText,
            status: remainingText,
          });
        } 
    } catch (err) {
      setDeadlineText({
        date: "Not Scheduled",
        status: "",
      });
    }
  };

  fetchDeadline();
}, [currentUser]);


  const stats =
    currentUser?.role === "student"
      ? studentStats
      : defaultStats;

  const forms = [
    {
      title: "Teacher Feedback",
      description:
        "Share honest feedback to improve teaching quality and learning experiences.",
      buttonLabel: "Feedback",
      buttonClass: "feedback-btn",
    },
    {
      title: "Raise a Grievance",
      description:
        "Report issues confidentially and help us build a better campus environment.",
      buttonLabel: "Grievance",
      buttonClass: "grievance-btn",
    },
  ];

  return (
    <section className="dashboard-hero">
      <motion.h1
        className="dashboard-title"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Hello {currentUser?.name},
      </motion.h1>

      <motion.p
        className="dashboard-subtitle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {currentUser?.role === "student"
          ? `Semester ${currentUser?.current_semester}, Batch ${currentUser?.batch}`
          : "Manage your grievances with ease"}
      </motion.p>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15 }}
          >
            <StatsCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* <div className="forms-grid">
        {forms.map((form, index) => (
          <motion.div
            key={form.title}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.5 + index * 0.2,
            }}
          >
            <FormCard {...form} />
          </motion.div>
        ))}
      </div> */}
    </section>
  );
};

export default GreetingSection;