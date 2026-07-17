import React, { useState, useEffect } from "react";
import { apiAxios } from "../../../utils/api";
import "./feedbackmonitor.css";
import { useAuth } from "../../../contexts/AuthContext";
import { getAcademicYear } from "../../../utils/getAcademicYear";
import { generateAcademicYears } from "../../../utils/generateAcademicYears";

const FeedbackMonitor = () => {
  const { currentUser } = useAuth();

  const [filters, setFilters] = useState({
    academicYear: getAcademicYear(),
    semester: 1,
  });

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(!filters.academicYear || !filters.semester){
      setStudents([]);
      return;
    }
    fetchStudents();
  }, [filters.academicYear, filters.semester]);

  const handleChange = (e) => {
    const { name, value} = e.target;
    setFilters({ ...filters, [name]: value });
  };

  const fetchStudents = async () => {
    if (!filters.academicYear || !filters.semester) {
      alert("Please select Academic Year and Semester.");
      return;
    }

    try {
      setLoading(true);

      const res = await apiAxios().get(
        `/student-sem-feedback/academicYear/${filters.academicYear}/semester/${filters.semester}`
      );

      setStudents(res.data);
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.error || "Failed to fetch student details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-monitor-container">
      <div className="feedback-monitor-header">
        <h2>Feedback Monitor</h2>
      </div>

      <div
        className="feedback-filters"
      >
        <div className="filter-group">
          <label>Academic Year</label>
          <br />
          <select
            name="academicYear"
            value={filters.academicYear}
            onChange={handleChange}
          >
            {generateAcademicYears(4).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Semester</label>
          <br />
          <select
            name="semester"
            value={filters.semester}
            onChange={handleChange}
          >
            {/* <option value="">Select Semester</option> */}

            {[1,2,3,4,5,6,7,8].map((sem)=>(
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>

      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="feedback-table-container">
        <table
          className="feedback-table"
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Program</th>
              <th>Branch</th>
              <th>Name</th>
              <th>Batch</th>
              <th>Joined Year</th>
              <th>Semester Status</th>
              <th>Feedback Status</th>
              <th>Submitted At</th>
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student) => (
                <tr key={student.studentId}>
                  <td>{student.studentId}</td>

                  <td>{student.program}</td>

                  <td>{student.branch}</td>

                  <td>{student.name}</td>

                  <td>{student.batch}</td>

                  <td>{student.joined_year}</td>

                  <td>
                    <span className="sem-status">
                      {student.status}
                    </span>
                    </td>

                  <td>
                    <span
                      className={
                        student.feedback?.submitted
                        ? "status-badge status-submitted"
                        : "status-badge status-pending"
                      }
                    >
                      {student.feedback?.submitted
                        ? "Submitted"
                        : "Not Submitted"}
                    </span>
                  </td>

                  <td>
                    {student.feedback?.submittedAt
                      ? new Date(
                          student.feedback.submittedAt
                        ).toLocaleDateString("en-IN")
                      : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-state">
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
};

export default FeedbackMonitor;