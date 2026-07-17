import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import "./FacultySelfPerformance.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logoPng from "../../assests/anna_univ_logo.png";
import LogoutButton from "../../components/LogoutButton";
import { apiFetch } from "../../utils/api";
import { getAcademicYear } from "../../utils/getAcademicYear";
import { generateAcademicYears } from "../../utils/generateAcademicYears";
import Select from "react-select";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const FacultySelfPerformance = () => {
  const { currentUser } = useAuth();
  const [facultyCourses, setFacultyCourses] = useState([]);
  const [courseBatchStats, setCourseBatchStats] = useState({});
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [yearlyPerformance, setYearlyPerformance] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  useEffect(() => {
    const years = generateAcademicYears(5);
    setAcademicYears(years);
    setSelectedAcademicYear(getAcademicYear());
  }, []);

  useEffect(() => {
    if(!selectedAcademicYear) return;

    const fetchFacultyData = async () => {
      try {
      
        setLoading(true);
        // Fetch courses assigned to this faculty (regular)
        const coursesResponse = await apiFetch(
          `http://localhost:5000/api/assignments/academicYear/${selectedAcademicYear}/faculty/${currentUser.facultyRef}`
        );
        let coursesData = [];
        if (coursesResponse.ok) {
          coursesData = await coursesResponse.json();
        }
        console.log(coursesData);
        // Fetch elective courses assigned to this faculty
        const electiveCoursesResponse = await apiFetch(
          `http://localhost:5000/api/electiveCourseFacultyAssignment/academicYear/${selectedAcademicYear}/faculty/${currentUser.facultyRef}`
        );
        let electiveCoursesData = [];
        if (electiveCoursesResponse.ok) {
          electiveCoursesData = await electiveCoursesResponse.json();
        }
        // Map elective courses to match the regular assignment structure
        const mappedElectives = electiveCoursesData.map((e) => ({
          course: e.electiveCourse,
          batch: e.batch,
          semester: e.electiveCourse?.semester,
          program: e.electiveCourse?.program,
          branch: e.electiveCourse?.branch,
          academicYear: e.academicYear,
          isElective: true,
        }));
        // Combine regular and elective courses
        const allCourses = [
          ...coursesData.map((c) => ({
            ...c,
            isElective: false
          })),
          ...mappedElectives,
        ];
        setFacultyCourses(allCourses);

        // Fetch academic-yearly performance data (already includes all feedbacks)
        const yearlyResponse = await apiFetch(
          `http://localhost:5000/api/feedback/faculty/academic-yearly/${currentUser.facultyRef}`
        );
        if (yearlyResponse.ok) {
          console.log(yearlyPerformance);
          setYearlyPerformance(await yearlyResponse.json());
        }

        const commentsResponse = await apiFetch(
          `http://localhost:5000/api/feedback/faculty/${currentUser.facultyRef}/comments`
        );

        if (commentsResponse.ok) {
          setComments(await commentsResponse.json());
        }

        // Fetch per-course, per-batch stats for all courses
        const stats = {};
        for (const assignment of allCourses) {
          if (!assignment.course?._id || !assignment.batch) continue;
          const res = await apiFetch(
            `http://localhost:5000/api/faculties/${currentUser.facultyRef}/performance/course/${assignment.course._id}/batch/${assignment.batch}`
          );
          if (res.ok) {
            stats[`${assignment.course._id}_${assignment.batch}`] = await res.json();
          }
        }

        setCourseBatchStats(stats);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFacultyData();
  }, [currentUser.facultyRef, selectedAcademicYear]);


  const handleAcademicYearChange = (selectedOption) => {
    setSelectedAcademicYear(selectedOption.value);
  };


  //maps branch with full forms - important! update this for all additional branches
  const branchNames = {
    "CSE" : "COMPUTER SCIENCE AND ENGINEERING",
    "CSE(DS)" : "CSE (SPECIALIZATION IN DATA SCIENCE AND CYBERSECURITY)",
    "ADS" : "ARTIFICIAL INTELLIGENCE AND DATA SCIENCE",
  }

  // PDF Download Handler for a course+batch
  const handleDownloadPDF = (assignment, stat) => {
    const doc = new jsPDF();
    doc.addImage(logoPng, "PNG", 10, 10, 30, 28);
    doc.setFontSize(14);
    doc.text("ANNA UNIVERSITY :: CHENNAI - 600025", 105, 20, {
      align: "center",
    });
    doc.setFontSize(12);
    doc.text("STUDENTS FEEDBACK FORM", 105, 28, { align: "center" });
    doc.setFontSize(10);
    doc.text("(Based on Higher Education G.O(Ms).No.19, dt 14/1/20)", 105, 34, {
      align: "center",
    });
    // Build the body rows for the course details
    const bodyRows = [
      ["Course", ":", `${assignment.program === "UG"? "B.E.":"M.E."} - ${branchNames[assignment.course?.branch || assignment.branch]}  [FULL TIME]`,],
      [
        "Academic Year",
        ":",
        assignment.academicYear,
      ],
      ["Subject", ":", assignment.course?.name || "-"],
      ["Instructor", ":", currentUser?.name || "-"],
      ["Batch", ":", assignment.batch || "-"],
      ["Semester", ":", assignment.semester || "-"],
    ];
    autoTable(doc, {
      startY: 40,
      theme: "plain",
      styles: { fontSize: 10 },
      body: bodyRows,
      tableLineWidth: 0.1,
      tableLineColor: [0, 0, 0],
      margin: { left: 20, right: 20 },
    });
    // Feedback table
    const feedbackRows = (stat?.questionTexts || []).map((q, i) => [
      `${i + 1}. ${q}`,
      typeof stat?.questionRatings?.[i] === "number"
        ? stat.questionRatings[i].toFixed(2)
        : "N/A",
    ]);
    feedbackRows.push([
      "Average Score",
      stat?.questionRatings
        ? (
            stat.questionRatings.reduce((sum, q) => sum + q, 0) /
            stat.questionRatings.length
          ).toFixed(2)
        : "N/A",
    ]);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 5,
      head: [["", "Out of 5"]],
      body: feedbackRows,
      styles: { fontSize: 10 },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: "bold",
      },
      columnStyles: { 1: { halign: "center" } },
      margin: { left: 20, right: 20, top: 20 },

      didParseCell: function (data) {
        if (data.row.raw[0] === "Average Score") {
          data.cell.styles.fontStyle = "bold";   // Make text bold
        }
      },
    });
    doc.save(
      `${currentUser?.name || "faculty"}_${
        assignment.course?.name || "course"
      }_${assignment.batch}-batch_performance_${assignment.academicYear}.pdf`
    );
  };

  // Helper function to get performance color
  const getPerformanceColor = (score) => {
    if (score >= 20) return "#1cc88a";
    if (score >= 15) return "#f6c23e";
    return "#e74a3b";
  };

  const years = Object.keys(yearlyPerformance).sort();

  //courses for selected academic year only
  const filteredCourseAssignments = facultyCourses.filter(
    assignment =>
      assignment.academicYear === selectedAcademicYear ||
      assignment.course?.academicYear === selectedAcademicYear
  );

  // Stats for selected academic year only
  const filteredCourseStats = filteredCourseAssignments
    .map(
      (assignment) =>
        courseBatchStats[
          `${assignment.course?._id}_${assignment.batch}`
        ]
    )
    .filter(Boolean);

  // Compute total feedbacks given
  const totalFeedbacks = filteredCourseStats.reduce(
    (sum, stat) => sum + (stat?.totalFeedbacks || 0),
    0
  );

  // Compute overall average question-wise ratings
  const questionSums = [];
  const questionCounts = [];
  let questionTexts = [];

  filteredCourseStats.forEach((stat) => {
    if (!stat.questionRatings || !stat.questionTexts) return;

    stat.questionRatings.forEach((rating, i) => {
      questionSums[i] = (questionSums[i] || 0) + rating;
      questionCounts[i] = (questionCounts[i] || 0) + 1;

      if (!questionTexts[i]) {
        questionTexts[i] = stat.questionTexts[i];
      }
    });
  });

  const overallQuestionAverages = questionSums.map((sum, i) =>
    questionCounts[i] ? (sum / questionCounts[i]).toFixed(2) : "N/A"
  );

  const overallScore =
    yearlyPerformance[selectedAcademicYear] ?? 0;

  if (loading) {
    return <div className="performanceViewWrapper">Loading...</div>;
  }
  if (error) {
    return <div className="performanceViewWrapper">{error}</div>;
  }

  const chartData = {
    labels: years,
    datasets: [
      {
        label: "Performance Score",
        data: years.map((year) => yearlyPerformance[year]),
        backgroundColor: years.map((year) =>
          getPerformanceColor(yearlyPerformance[year])
        ),
        borderRadius: 8,
        maxBarThickness: 70,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        display: false,
      },

      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.parsed.y.toFixed(1)} / 25`,
        },
      },
    },

    scales: {
      y: {
        beginAtZero: true,
        max: 25,

        ticks: {
          stepSize: 5,
          color: "#64748b",
          font: {
            size: 14,
            weight: "600",
          },
        },

        grid: {
          color: "#e5e7eb",
        },

        border: {
          color: "#cbd5e1",
          width: 2,
        },
      },

      x: {
        ticks: {
          color: "#475569",
          font: {
            size: 14,
            weight: "600",
          },
        },

        grid: {
          display: false,
        },

        border: {
          color: "#cbd5e1",
          width: 2,
        },
      },
    },
  };

  return (
    <div className="performanceViewWrapper">
      {/* Page Heading */}
      <div className="pageHeader">
        <img
          src={logoPng}
          alt="Anna University Logo"
          className="headerLogo"
        />
        <div className="headerTextGroup">
          <h1 className="pageTitle">
            Faculty Self Performance Dashboard
          </h1>
          <div className="pageSubtitle">
            Empowering Excellence through Feedback
          </div>
        </div>
      </div>
      
      {/* Faculty Header */}
      <div className="performanceHeader">
        <div className="performanceProfile">
        <div className="performanceAvatar">
          {currentUser?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div className="performanceName">{currentUser?.name}</div>
          <div className="performanceDesignation">
            {currentUser?.designation}
          </div>
          <div className="performanceId">ID: {currentUser?.id}</div>
        </div>
        </div>
        <div className="headerActions">
          <div className="headerYearSelector">
            <label>Academic Year</label>

            <Select
              className="academicYearSelect"
              classNamePrefix="academicYear"
              value={{
                value: selectedAcademicYear,
                label: selectedAcademicYear,
              }}
              onChange={handleAcademicYearChange}
              options={academicYears.map((year) => ({
                value: year,
                label: year,
              }))}
              isSearchable={false}
              placeholder="Select Academic Year"
            />
          </div>
        <LogoutButton />
        </div>
      </div>
      {/* Overall Performance Score */}
      <div className="overallScoreSection">
        <h3>Overall Performance Score</h3>
        <div>
          <div className="scoreCard">
            <div className="scoreValue">
                {Number(overallScore).toFixed(2)}
              <span className="scoreMax">/25</span>
            </div>
            <div>
              Overall Score
            </div>
          </div>

          <div className="scoreCard">
            <div className="scoreValue">{totalFeedbacks}</div>
            <div>
              Total Feedbacks
            </div>
          </div>

          <div className="scoreCard">
            <div className="scoreValue">{filteredCourseAssignments.length}
                </div>
            <div>
              Courses Taught
            </div>
          </div>
        </div>

        {overallQuestionAverages.length > 0 && (
          <div className="section">

            <h4>Average Question-wise Ratings (All Courses & Batches)</h4>

            <div className="questionAveragesGrid">
              {overallQuestionAverages.map((avg, i) => (

                <div key={i} className="questionAverageBox">
                  <div className="questionText">{questionTexts[i]}</div>
                  <div className="ratingRow">

                    <span className="ratingValue">{avg}/5</span>
                    <span className="ratingStars">

                      {Array.from({ length: 5 }).map((_, j) => (
                        <span
                          key={j}
                          className={
                            j < Math.round(Number(avg))
                              ? "starFilled"
                              : "starEmpty"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {/* Courses Taken */}
      {facultyCourses.length > 0 && (
        <div className="section">
          <h3>Courses Taken</h3>

          {facultyCourses.length === 0 ? (
            <div className="emptyCourses">
              No courses assigned for Academic Year{" "}
              <strong>{selectedAcademicYear}</strong>.
            </div>
          ) : (
          <div className="coursesGrid">
            {facultyCourses.map((assignment, index) => {
              const stat =
                courseBatchStats[
                  `${assignment.course?._id}_${assignment.batch}`
                ];
              const avgRating =
                stat && stat.questionRatings && stat.questionRatings.length > 0
                  ? stat.questionRatings.reduce((a, b) => a + b, 0) /
                    stat.questionRatings.length
                  : 0;
              // const isExpanded = expandedIndex === index;
              return (
                <div
                  className="courseCard"
                  key={index}
                >
                  <div className="courseHeader">
                    <div className="courseTitle">
                    <h4>
                      {assignment.course?.name || "Unknown Course"}
                      {assignment.isElective && (
                        <span
                          style={{
                            color: "#e67e22",
                            fontSize: 13,
                            marginLeft: 8,
                          }}
                        >
                          (Elective)
                        </span>
                      )}
                    </h4>
                    </div>
                    <div className="courseTags">
                      <span 
                      className="programIcon">
                        {assignment.program || assignment.course?.program || "N/A"}
                      </span>
                      <span className="courseCode">
                        {assignment.course?.code || "N/A"}
                      </span>
                    </div>
                  </div>
                  <div className="courseDetails">
                    <div className="courseInfo">
                        <span
                          className="branchAcr"
                          style={{
                            fontSize: 12,
                          }}
                        >
                          {assignment.course?.branch || "Unknown Course"}
                      </span>
                      <span>Semester: {assignment.semester}</span>
                      <span>Batch: {assignment.batch}</span>
                      <span>
                        Total Feedbacks: {stat?.totalFeedbacks ?? "N/A"}
                      </span>
                    </div>
                    <div className="courseRating">
                      <div className="ratingStars">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span
                            key={i}
                            className={
                              i < avgRating
                                ? "starFilled"
                                : "starEmpty"
                            }
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <div className="ratingValue">
                        {avgRating.toFixed(1)}/5
                      </div>
                    </div>
                  </div>
                  {/* Per-course, per-batch stats, only show in Modal */}
                  <div className="courseFooter">
                    <button
                      className="viewButton"
                      onClick={() =>
                        setSelectedCourse({
                          assignment,
                          stat,
                        })
                      }
                    >
                      View Details +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          )}
        </div>
      )}
      {/* Yearly Performance Graph */}
      {years.length > 0 && (
        <div className="section">
          <h3>Performance by Academic Year</h3>
      
          <div className="chartContainer">
            <Bar
              data={chartData}
              options={chartOptions}
            />
          </div>
        </div>
      )}
      {/* No Data Message */}
      {facultyCourses.length === 0 && years.length === 0 && (
        <div className="noDataMessage">
          <p>No course assignments or performance data available for you.</p>
        </div>
      )}

      {comments.length > 0 && (
        <div className="section">
          <h3>Anonymous Student Comments</h3>

          <div className="commentsGrid">
            {comments.slice(0, 3).map((comment, index) => (
              <div
                key={index}
                className="commentCard"
              >
                <div className="commentQuote">
                  "
                </div>
                <strong>{comment.additionalComments}</strong>
                <span className="commentDate">
                  {new Date(comment.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
            ))}
          </div>
          
          {comments.length > 3 && (
            <button
              className="viewAllButton"
              onClick={() => setShowCommentsModal(true)}
            >
              View All Comments ({comments.length})
            </button>
          )}
        </div>
      )}

      {selectedCourse && (
        <div
            className="modalOverlay"
            onClick={() => setSelectedCourse(null)}
        >
            <div
                className="modal"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    className="closeButton"
                    onClick={() => setSelectedCourse(null)}
                >
                    ✕
                </button>

                <h2>
                    {selectedCourse.assignment.course?.name}
                </h2>

                {selectedCourse.assignment.isElective && (
                    <span className="electiveBadge">
                        Elective Course
                    </span>
                )}

                <div className="modalInfoGrid">
              
                    <div>
                        <strong>Course Code</strong>
                        <p>{selectedCourse.assignment.course?.code}</p>
                    </div>
              
                    <div>
                        <strong>Program</strong>
                        <p>{selectedCourse.assignment.program}</p>
                    </div>
              
                    <div>
                        <strong>Semester</strong>
                        <p>{selectedCourse.assignment.semester}</p>
                    </div>
              
                    <div>
                        <strong>Batch</strong>
                        <p>{selectedCourse.assignment.batch}</p>
                    </div>
              
                    <div>
                        <strong>Total Feedbacks</strong>
                        <p>{selectedCourse.stat?.totalFeedbacks ?? 0}</p>
                    </div>
              
                    <div>
                        <strong>Average Score</strong>
                        <p>
                            {selectedCourse.stat?.avgScore
                                ? selectedCourse.stat.avgScore.toFixed(2)
                                : "N/A"}
                            /25
                        </p>
                    </div>
                            
                </div>
                            
                <hr />
                            
                <h3 className="questionRatingHeading">Question-wise Ratings</h3>
                            
                <table className="ratingTable">
                    <thead>
                        <tr>
                            <th>Question</th>
                            <th>Rating</th>
                        </tr>
                    </thead>
                            
                    <tbody>
                            
                        {selectedCourse.stat?.questionRatings?.map(
                            (rating, i) => (
                                <tr key={i}>
                                    <td>
                                        {
                                            selectedCourse.stat.questionTexts[i]
                                        }
                                    </td>
                                      
                                    <td>
                                        {rating.toFixed(2)}/5
                                    </td>
                                </tr>
                            )
                        )}

                    </tbody>
                </table>
                      
                <button
                    className="downloadButton"
                    onClick={() =>
                        handleDownloadPDF(
                            selectedCourse.assignment,
                            selectedCourse.stat
                        )
                    }
                >
                    Download PDF
                </button>
              </div>
            </div>
        )}

        {showCommentsModal && (
          <div
          className="modalOverlay"
          onClick={() => setShowCommentsModal(false)}
          >                  
            <div
            className="commentsModal"
            onClick={(e)=>e.stopPropagation()}
            >
              <button
                className="closeCommentsButton"
                onClick={()=>setShowCommentsModal(false)}
              >
                ✕
              </button>
          
              <h2>Anonymous Student Comments</h2>
              <div className="commentsList">

                {comments.map((comment,index)=>(
          
                <div
                  key={index}
                  className="commentCard"
                >
                  <p>{comment.additionalComments}</p>
                  <span className="commentDate">
                    {new Date(comment.createdAt).toLocaleDateString("en-IN")}
                  </span> 
                </div>
                ))}
          </div>
          </div>
          </div>
          )}
      </div>
  );
};

export default FacultySelfPerformance;
