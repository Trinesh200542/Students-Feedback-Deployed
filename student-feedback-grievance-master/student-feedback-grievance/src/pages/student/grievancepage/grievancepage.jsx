import React, { useState, useEffect } from "react";
import styles from "./grievancepage.module.css";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { FaExclamationTriangle, FaExclamationCircle } from "react-icons/fa";
import HeaderBar from "../../../components/HeaderBar";
import FooterBar from "../../../components/FooterBar";
import { useAuth } from "../../../contexts/AuthContext";
import { apiFetch } from '../../../utils/api';


const GrievancePage = () => {
  const { currentUser } = useAuth();
  const [formData, setFormData] = useState({
    category: "",
    subject: "",
    description: "",
    department: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // useEffect(() => {
  //   const fetchAssignments = async () => {
  //     try {
  //       setLoading(true);
  //       setError("");

  //       // Fetch course assignments for the student
  //       const response = await fetch(
  //         `http://localhost:5000/api/assignments/semester/${currentUser.current_semester}/batch/${currentUser.batch}`
  //       );

  //       if (!response.ok) {
  //         throw new Error("Failed to fetch course assignments");
  //       }

  //       const assignments = await response.json();
  //       console.log("Course assignments:", assignments);

  //       // Extract unique courses and create faculty mapping
  //       const uniqueCourses = [];
  //       const facultyMapping = {};

  //       assignments.forEach((assignment) => {
  //         const courseId = assignment.course._id;
  //         if (!uniqueCourses.find((c) => c._id === courseId)) {
  //           uniqueCourses.push(assignment.course);
  //         }
  //         facultyMapping[courseId] = assignment.faculty;
  //       });

  //       setCourses(uniqueCourses);
  //       setCourseFacultyMapping(facultyMapping);
  //     } catch (error) {
  //       console.error("Error fetching assignments:", error);
  //       setError("Failed to load course assignments. Please try again later.");
  //       toast.error("Failed to load course assignments");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   if (currentUser?.current_semester && currentUser?.batch) {
  //     fetchAssignments();
  //   }
  // }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const studentId = currentUser?.studentRef || currentUser?._id;
      
      const response = await apiFetch("http://localhost:5000/api/grievances", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student: studentId,
          faculty: null, // Can be null for general grievances
          course: null, // Can be null for general grievances
          batch: currentUser.batch,
          semester: currentUser.current_semester,
          category: formData.category,
          subject: formData.subject,
          grievanceText: formData.description,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit grievance");
      }

      const result = await response.json();
      console.log("Grievance submitted:", result);
      toast.success("Grievance submitted successfully!");
      
      // Reset form
      setFormData({
        category: "",
        subject: "",
        description: "",
        department: "",
      });
    } catch (error) {
      console.error("Error submitting grievance:", error);
      toast.error(
        error.message || "Failed to submit grievance. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    "Academic",
    "Administrative",
    "Infrastructure",
    "Hostel",
    "Other"
  ];

  // const departments = [
  //   "Computer Science",
  //   "Electrical Engineering",
  //   "Mechanical Engineering",
  //   "Civil Engineering",
  //   "Administration"
  // ];
        
        if (loading) {
            return (
                <>
                <div className={styles.page}>
                    <HeaderBar />
                    <div className={styles.backgroundImage}></div>
                    <div className={styles.pageOverlay}></div>
            
                    <main className={styles.main}>
                        <div className={styles.card}>
                            <h1 className={styles.title}>Submit Grievance</h1>
            
                            <p className={styles.subtitle}>
                                Share your concerns with the administration.
                            </p>
            
                            <div className={styles.center}>
                                Loading...
                            </div>
                        </div>
                    </main>
            
                    <FooterBar />
                </div>
                </>
            );
        }


        if (error) {
            return (
                <>
                <div className={styles.page}>
                    <HeaderBar />
                    <div className={styles.backgroundImage}></div>
                    <div className={styles.pageOverlay}></div>
            
                    <main className={styles.main}>
                        <div className={styles.card}>
                            <h1 className={styles.title}>Submit Grievance</h1>
            
                            <p className={styles.subtitle}>
                                Share your concerns with the administration.
                            </p>
            
                            <div className={styles.error}>
                                {error}
                            </div>
                        </div>
                    </main>
            
                    <FooterBar />
                </div>
                </>
            );
        }
  return (
    <>
    <div className={styles.page}>
    <HeaderBar />

    <div className={styles.backgroundImage}></div>
    <div className={styles.pageOverlay}></div>

    <main className={styles.main}>
        <motion.div
            className={styles.card}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >

            <h1 className={styles.title}>
                <FaExclamationTriangle />
                Submit Grievance
            </h1>

            <p className={styles.subtitle}>
                Share your concerns with the administration.
            </p>        
                <form className={styles.form} onSubmit={handleSubmit}>
                  <motion.div
                    className={styles.formSection}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <label className={styles.label}>
                      <FaExclamationCircle />
                      Category
                    </label>
                    <select
                      className={styles.select}
                      value={formData.category}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, category: e.target.value }))
                      }
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </motion.div>
                    
                  <motion.div
                    className={styles.formSection}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    <label className={styles.label}>
                      <FaExclamationCircle />
                      Subject
                    </label>
                    <input
                      type="text"
                      className={styles.input}
                      placeholder="Brief subject about your grievance"
                    
                      value={formData.subject}
                      maxLength={120}
                    
                      onChange={(e)=>
                      setFormData(prev=>({
                      ...prev,
                      subject:e.target.value
                      }))
                      }
                      required
                    />
                    <div className={styles.charCount}>
                      {formData.subject.length}/120 characters
                    </div>
                  </motion.div>
                    
                  <motion.div
                    className={styles.formSection}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <label className={styles.label}>
                      <FaExclamationCircle />
                      Detailed Description
                    </label>
                    <textarea
                      className={styles.textarea}
                      value={formData.description}
                      maxLength={1000}
                      placeholder="Describe your grievance in detail..."
                      onChange={(e)=>
                      setFormData(prev=>({
                      ...prev,
                      description:e.target.value
                      }))
                      }
                      required
                    />
                    <div className={styles.charCount}>
                      {formData.description.length}/1000 characters
                    </div>
                  </motion.div>
                    
                  <button
                    type="submit"
                    className={styles.submit}
                    disabled={isSubmitting}
                    >
                    { isSubmitting ? "Submitting..." : "Submit Grievance" }
                  </button>
                </form>
            </motion.div>
          </main>
        <FooterBar />
      </div>
    </>
  );
};

export default GrievancePage;
