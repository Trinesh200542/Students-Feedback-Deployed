import React, { useEffect, useState } from "react";
import styles from "./feedbackpage.module.css";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { FaStar } from "react-icons/fa";
// import backgroundImage from "../../../assests/Red_Building_Cropped.jpg";
import HeaderBar from "../../../components/HeaderBar";
import FooterBar from "../../../components/FooterBar";
import { useAuth } from "../../../contexts/AuthContext";
import { apiFetch, apiAxios } from '../../../utils/api';
import { getAcademicYear } from "../../../utils/getAcademicYear";
import Select from "react-select";


const FeedbackPage = () => {
  const { currentUser, updateCurrentUser } = useAuth();
  const [pendingSemesters, setPendingSemesters] = useState([]);
  const [selectedPendingSemester, setSelectedPendingSemester] = useState(null);
  const [formData, setFormData] = useState({
    course: null,
    faculty: null,
    questionRating: [
      {
        question:
          "Has the faculty covered entire syllabus prescribed by CSVTU/DTE/College Board?",
        rating: 0,
      },
      {
        question: "Has the faculty covered relevant topics beyond syllabus?",
        rating: 0,
      },
      {
        question:
          "Effectiveness of faculty in terms of (i) Technical/Course content",
        rating: 0,
      },
      {
        question: "Communication skills",
        rating: 0,
      },
      {
        question: "Use of teaching aids",
        rating: 0,
      },
      {
        question: "Pace at which the course content covered",
        rating: 0,
      },
      {
        question: "Motivation and inspiration for students to learn",
        rating: 0,
      },
      {
        question: "Practical demonstration",
        rating: 0,
      },
      {
        question: "Hands on training",
        rating: 0,
      },
      {
        question: "Clarity of expectations of students",
        rating: 0,
      },
      {
        question: "Willingness to offer advice and help to students",
        rating: 0,
      },
    ],
    additionalComments: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [courseFacultyMapping, setCourseFacultyMapping] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deadline, setDeadline] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState({});

  const isPendingMode = selectedPendingSemester !== null;

  const activeAcademicYear = isPendingMode
    ? selectedPendingSemester.value.academicYear
    : getAcademicYear();

  const activeSemester = isPendingMode
    ? selectedPendingSemester.value.semester
    : currentUser.current_semester;


  useEffect(() => {
      if (!currentUser) return;
      fetchPendingSemesters();
      fetchDeadline();
  }, [currentUser]);

  useEffect(() => {
    if (selectedPendingSemester){
      fetchAssignments(
        selectedPendingSemester.value.academicYear,
        selectedPendingSemester.value.semester
      );
    }
  }, [selectedPendingSemester]);

  useEffect(() => {
    if (!selectedPendingSemester) {
        fetchAssignments();
    }
  }, [selectedPendingSemester]);

  // console.log("form data ", formData);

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
        setDeadline("Feedback submission not scheduled yet. Come back later.");
        return;
      }

      const data = await response.json();

      const deadline = new Date(
        data.deadline
      );

      const now = new Date();

      if (now > deadline) {
        // Student already completed everything
        if (currentUser?.isFeedbackGiven) {
          setDeadline("");
          return;
        }

        setDeadline("No longer accepting feedbacks. Feedback submission deadline has passed.");
        return;
      }
      
      setDeadline("");
      await fetchAssignments();  
    } catch (err) {
        setDeadline("Feedback submission not scheduled yet.");
      }
    };  

    const fetchAssignments = async (
      academicYear = getAcademicYear(),
      semester = currentUser.current_semester
    ) => {
      try {
        setLoading(true);
        const response = await apiFetch(
          `http://localhost:5000/api/assignments/academicYear/${academicYear}/program/${currentUser?.program}/branch/${currentUser?.branch}/semester/${semester}/batch/${currentUser?.batch}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch assignments");
        }

        const data = await response.json();
        // console.log("Assignments data:", data);

        // Create course-faculty mapping
        const mapping = {};
        const courseList = [];

        data.forEach((assignment) => {
          if (assignment.course && assignment.faculty) {
            mapping[assignment.course._id] = assignment.faculty;
            courseList.push(assignment.course);
          }
        });

        setCourseFacultyMapping(mapping);
        setCourses(courseList);

        // Fetch elective assignments
        const electiveResponse = await apiFetch(
          `http://localhost:5000/api/elective-student-assignments/student/${currentUser?.id}`
        );

        if (!electiveResponse.ok) {
          throw new Error("Failed to fetch elective assignments");
        }

        const electiveData = await electiveResponse.json();
        // Gather all {electiveCourse, batch} pairs
        const electivePairs = electiveData.flatMap((assignment) =>
          assignment.electives.map((elective) => ({
            course: elective.electiveCourse,
            batch: elective.batch,
          }))
        );

        // Fetch faculty for each elective course+batch
        const electiveWithFaculty = await Promise.all(
          electivePairs.map(async ({ course, batch }) => {
            if (!course || !batch) return null;
            const res = await apiFetch(
              `http://localhost:5000/api/electiveCourseFacultyAssignment/electiveCourse/${course._id}/batch/${batch}`
            );
            if (!res.ok) throw new Error("Faculties not getting");
            const data = await res.json();
            // data is an array, take the first assignment (if any)
            const faculty = data[0]?.faculty || null;
            return faculty
              ? { course, faculty, isElective: true, batch }
              : null;
          })
        );
        // Remove nulls
        const validElectiveAssignments = electiveWithFaculty.filter(Boolean);
        // Combine with regular courses
        const combinedCourses = [
          ...courseList.map((c) => ({ ...c, isElective: false })),
          ...validElectiveAssignments.map((e) => ({
            ...e.course,
            isElective: true,
            batch: e.batch,
          })),
        ];

        const combinedMapping = { ...mapping };
        validElectiveAssignments.forEach((e) => {
          if (e.course && e.faculty) {
            combinedMapping[e.course._id] = e.faculty;
          }
        });
        setCourses(combinedCourses);
        setCourseFacultyMapping(combinedMapping);

        // Check feedback status for each course
        const statusMap = {};
        for (const course of combinedCourses) {
          try {
            const studentId = currentUser?.studentRef || currentUser?._id;
            const feedbackResponse = await apiFetch(
              `http://localhost:5000/api/feedback/check/${studentId}/${course._id}/${academicYear}/${currentUser.program}/${course.batch || currentUser.batch}/${semester}`
            );
            if (feedbackResponse.ok) {
              const feedbackData = await feedbackResponse.json();
              statusMap[course._id] = feedbackData.exists;
            }
          } catch (error) {
            console.error(
              `Error checking feedback for course ${course._id}:`,
              error
            );
            statusMap[course._id] = false;
          }
        }
        setFeedbackStatus(statusMap);

        // Set default course and faculty if available
        if (combinedCourses.length > 0) {
          const defaultCourse =
            combinedCourses.find(
              c => !statusMap[c._id]
            ) || combinedCourses[0];
          const defaultFaculty = combinedMapping[defaultCourse._id];

          setFormData(prev => ({
              ...prev,
              course: defaultCourse,
              faculty: defaultCourse
                  ? combinedMapping[defaultCourse._id]
                  : null,
          }));
        }
      } catch (error) {
        console.error("Error fetching assignments:", error);
        setError("Failed to load course assignments. Please try again later.");
        toast.error("Failed to load course assignments");
      } finally {
        console.log("Setting loading false");
        setLoading(false);
      }
    };
  

  const handleCourseChange = (courseId) => {
    const selectedCourse = courses.find((course) => course._id === courseId);
    const assignedFaculty = courseFacultyMapping[courseId];

    setFormData((prev) => ({
      ...prev,
      course: selectedCourse,
      faculty: assignedFaculty,
      // Reset ratings when course changes
      questionRating: prev.questionRating.map((item) => ({
        ...item,
        rating: 0,
      })),
      additionalComments: "",
    }));
  };

  const handleRatingChange = (questionIndex, rating) => {
    setFormData((prev) => ({
      ...prev,
      questionRating: prev.questionRating.map((item, index) =>
        index === questionIndex ? { ...item, rating } : item
      ),
    }));
  };

  const fetchPendingSemesters = async () => {

    try {

        const res = await apiAxios().get(
            `/student-sem-feedback/student/${currentUser.studentRef}/pending-sem-courses`
        );
        const options = res.data.map(item => ({
            value: item,
            label: `${item.academicYear} • Semester ${item.semester}`
        }));

        setPendingSemesters(options);

        if (
            options.length &&
            (!selectedPendingSemester ||
                selectedPendingSemester.value.semester !== options[0].value.semester ||
                selectedPendingSemester.value.academicYear !== options[0].value.academicYear)
        ) {
            setSelectedPendingSemester(options[0]);
        }
        else{
          setSelectedPendingSemester(null);

        }

    } catch (err) {
        // console.log("The error is here");
        console.error(err);
    }
  };

  const loadPendingSemesterCourses = async (
    academicYear,
    semester
  ) => {

    await fetchAssignments(
      academicYear,
      semester
    );

  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.course || !formData.faculty) {
      toast.error("Please select a course");
      return;
    }

    // Check if all questions have ratings
    const hasAllRatings = formData.questionRating.every(
      (item) => item.rating > 0
    );
    if (!hasAllRatings) {
      toast.error("Please provide ratings for all questions");
      return;
    }

    // Check if feedback already given for this course
    if (feedbackStatus[formData.course._id]) {
      toast.error("Feedback already given for this course");
      return;
    }

    setIsSubmitting(true);

    try {
      const studentId = currentUser?.studentRef || currentUser?._id;
      const response = await apiFetch("http://localhost:5000/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student: studentId,
          faculty: formData.faculty._id,
          course: formData.course._id,
          academicYear: activeAcademicYear,
          program: currentUser.program,
          branch: currentUser.branch,
          batch: String(formData.course.batch || currentUser.batch),
          semester: activeSemester,
          questionRating: formData.questionRating,
          additionalComments: formData.additionalComments,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to submit feedback");
      }

      const result = await response.json();
      // console.log("Feedback submitted:", result);
      toast.success("Feedback submitted successfully!");

      // Check if all feedback is now given
      const updatedStatus = {
        ...feedbackStatus,
        [formData.course._id]: true,
      };

      setFeedbackStatus(updatedStatus);

      if (isPendingMode) {

          const remainingCourses = courses.filter(
              c => !updatedStatus[c._id]
          );
        
          if (remainingCourses.length === 0) {
          
              await apiAxios().put(
                  "/student-sem-feedback/complete",
                  {
                      studentId: currentUser.studentRef,
                      academicYear: activeAcademicYear,
                      semester: activeSemester,
                  }
              );
            
              toast.success(
                  `Semester ${activeSemester} Feedback Completed`
              );
            
              await fetchPendingSemesters();

              if (pendingSemesters.length === 0) {
                  await fetchAssignments(
                      getAcademicYear(),
                      currentUser.current_semester
                  );
              }
            
              return;
          }
      }
      
      // Update feedback status for this course
      setFeedbackStatus(updatedStatus);

      // update current user details
      if (result.updatedStudent) {
        updateCurrentUser(result.updatedStudent);
      }

      // const allFeedbackGiven = Object.values(updatedStatus).every(
      //   (status) => status === true
      // );

      // Reset form
      const nextCourse = courses.find(
        (course) => !updatedStatus[course._id]
      );
      
      setFormData({
        course: nextCourse || null,
        faculty: nextCourse
          ? courseFacultyMapping[nextCourse._id]
          : null,
        academicYear: getAcademicYear(),
        questionRating: formData.questionRating.map((item) => ({
          ...item,
          rating: 0,
        })),
        additionalComments: "",
      });
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error(
        error.message || "Failed to submit feedback. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if all feedback is given (only after loading is complete)
  const allFeedbackGiven =
    !loading &&
    Object.values(feedbackStatus).every((status) => status) &&
    courses.length > 0;


  const hasPendingPastFeedbacks = pendingSemesters.length > 0;

  const currentSemesterCompleted =
    currentUser?.isFeedbackGiven || allFeedbackGiven;

  if (currentSemesterCompleted && !hasPendingPastFeedbacks) {
    return (
      <>
      <div className={styles.page}>
          <div className={styles.backgroundImage}></div>
          <div className={styles.pageOverlay}></div>
          <HeaderBar />
          <main className={styles.main}>
          <div className={styles.card}>
            <h1 className={styles.title}>
              Course Feedback Form
            </h1>
            <p className={styles.subtitle}>
              Rate your faculty based on your learning experience
            </p>
            <div className={styles.completed}>
                <div>
                  <h3>Feedback Completed ✓</h3>
                  <p className={styles.fbCompletedMsg}>
                    Thank you for submitting feedback for all your assigned courses.
                  </p>
                </div>
            </div>
          </div>
          </main>
          <FooterBar />
        </div>
      </>
    );
  }

  if (deadline && pendingSemesters.length === 0) {
    return (
      <>
        <div className={styles.page}>
            <div className={styles.backgroundImage}></div>
            <div className={styles.pageOverlay}></div>

            <HeaderBar />

            <main className={styles.main}>
              <div className={styles.card}>
                <h1 className={styles.title}>
                  Course Feedback Form
                </h1>

                <p className={styles.subtitle}>
                  Rate your faculty based on your learning experience
                </p>
                <div className={styles.error}>
                  {deadline}
                </div>
              </div>
            </main>

          <FooterBar />

        </div>
      </>
    );
  }

  if (loading) {
    return (
      <>
        <div className={styles.page}>
          <div className={styles.backgroundImage}></div>
            <div className={styles.pageOverlay}></div>

              <HeaderBar />

              <main className={styles.main}>
                <div className={styles.card}>
                  <h1 className={styles.title}>
                    Course Feedback Form
                  </h1>

                  <p className={styles.subtitle}>
                    Rate your faculty based on your learning experience
                  </p>
                <div className={styles.center}>
                  Loading course assignments...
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
          <div className={styles.backgroundImage}></div>
            <div className={styles.pageOverlay}></div>
              <HeaderBar />
            <main className={styles.main}>
              <div className={styles.card}>
                <h1 className={styles.title}>
                  Course Feedback Form
                </h1>
                <p className={styles.subtitle}>
                  Rate your faculty based on your learning experience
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

  if (courses.length === 0 && pendingSemesters.length === 0) {
    return (
      <>
        <div className={styles.page}>
          <div className={styles.backgroundImage}></div>
          <div className={styles.pageOverlay}></div>
          <HeaderBar />
          <main className={styles.main}>
            <div className={styles.card}>
              <h1 className={styles.title}>
                Course Feedback Form
              </h1>
              <p className={styles.subtitle}>
                Rate your faculty based on your learning experience
              </p>
              <div className={styles.anounce}>
                No courses assigned yet. Your determination is appreciated!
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
          <div className={styles.backgroundImage}></div>
          <div className={styles.pageOverlay}></div>
          <HeaderBar />
          <main className={styles.main}>
            <div className={styles.card}>
              <h1 className={styles.title}>
                  Course Feedback Form
              </h1>
              <p className={styles.subtitle}>
                Rate your faculty based on your learning experience
              </p>
              {
  pendingSemesters.length > 0 && (
    <motion.div
      className={styles.formSection}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <label className={styles.label}>Pending Feedbacks</label>

      <select
        className={styles.pendingSelect}
          value={
            selectedPendingSemester
              ? `${selectedPendingSemester.value.academicYear}-${selectedPendingSemester.value.semester}`
              : ""
            }
            onChange={(e) => {
              const selected = pendingSemesters.find(
                (item) =>
                  `${item.value.academicYear}-${item.value.semester}` ===
                  e.target.value
              );
                    
              setSelectedPendingSemester(selected || null);
            }}
            >
             <option value="">Select Pending Semester</option>

              {pendingSemesters.map((item) => (
                <option
                  key={`${item.value.academicYear}-${item.value.semester}`}
                  value={`${item.value.academicYear}-${item.value.semester}`}
                >
                  {item.label}
                </option>
              ))}
                </select>
              </motion.div>
              )
             }
              <form className={styles.form} onSubmit={handleSubmit}>
                <motion.div
                  className={styles.formSection}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <label className={styles.label}>Course Name</label>
                  <select
                    name="courseName"
                    value={formData.course?._id || ""}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className={styles.select}
                    required
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.name} {course.isElective ? "(Elective)" : ""}{" "}
                        {feedbackStatus[course._id] ? "(Feedback Given)" : ""}
                      </option>
                    ))}
                  </select>
                </motion.div>
                  
                {formData.course && formData.faculty && (
                  <motion.div
                    className={styles.formSection}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    <label className={styles.label}>Faculty Name</label>
                      <div className={styles.facultyCard}>
                        <div className={styles.facultyName}>
                          {formData.faculty.name}
                        </div>
                
                        <div className={styles.facultyDesignation}>
                          {formData.faculty.designation}
                        </div>
                      </div>
                  </motion.div>
                )}

                {formData.course &&
                  formData.faculty &&
                  feedbackStatus[formData.course._id] && (
                    <motion.div
                      className={styles.formSection}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                    >
                      <div
                        className={styles.completed}
                      >
                        ✓ Feedback already given for this course
                      </div>
                    </motion.div>
                  )}

                {formData.course &&
                  formData.faculty &&
                  !feedbackStatus[formData.course._id] && (
                    <>
                      {formData.questionRating.map((question, index) => (
                        <motion.div
                          className={styles.formSection}
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.1 * (index + 2) }}
                        >
                          <label className={styles.label}>{question.question}</label>
                          <div className={styles.rating}>
                            {[1, 2, 3, 4, 5].map((rating) => (
                              <button
                                type="button"
                                onClick={() => handleRatingChange(index, rating)}
                                className={styles.starButton}
                              >
                                <FaStar
                                  className={
                                    question.rating >= rating
                                    ? `${styles.star} ${styles.starActive}`
                                    : styles.star
                                  }
                                />
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      ))}

                      <motion.div
                        className={styles.formSection}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.7 }}
                      >
                        <label className={styles.label}>Additional Comments</label>
                        <textarea
                          className={styles.textarea}
                          value={formData.additionalComments}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              additionalComments: e.target.value,
                            }))
                          }
                          placeholder="Share your thoughts and suggestions..."
                          maxLength={300}
                        />
                        <div className={styles.charCount}>
                          {formData.additionalComments.length}/300 characters
                        </div>
                      </motion.div>
                        
                      <button
                        className={styles.submit}
                        type="submit"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? "Submitting..." : "Submit Feedback"}
                      </button>
                    </>
                  )}
              </form>
            </div>
          </main>
        <FooterBar />
      </div>
    </>
  );
};

export default FeedbackPage;
