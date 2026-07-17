import React, { useEffect, useState } from "react";
import "./feedbackdeadline.css";
import { getAcademicYear } from "../../../utils/getAcademicYear";
import { generateAcademicYears } from "../../../utils/generateAcademicYears";
import { FaTrashAlt } from "react-icons/fa";

const programs = ["All", "UG", "PG"];

// const yearToSemesters = {
//   1: [1, 2],
//   2: [3, 4],
//   3: [5, 6],
//   4: [7, 8],
// };

const semesterType = ["EVEN", "ODD"];

const FeedbackDeadline = () => {

  useEffect(() => {
    setAcademicYears(generateAcademicYears(5));
    fetchDeadlines();
  }, []);

  const [loading, setLoading] = useState(false);
  const [academicYears, setAcademicYears] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    academicYear: getAcademicYear(),
    program: "All",
    semester: "EVEN",
    deadline: "",
  });

  const [deadlines, setDeadlines] = useState([]);

  // const validSemesters =
  //   yearToSemesters[form.year];


  const fetchDeadlines = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/feedback-deadline/active",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setDeadlines(data);
    } catch (err) {
      console.error(err);
    }
  };  

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClearAll = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete ALL feedback deadlines?\n\nThis action cannot be undone."
    );

    if(!confirmed) return;

    try{
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        "http://localhost:5000/api/feedback-deadline/clear-all",
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.error || "Failed to clear deadlines");
      }

      setSuccess(data.message);

      //refresh table
      fetchDeadlines();
    }
    catch(err){
      setError(err.message);
    }
    finally{
      setLoading(false);
    }

  }

  const handleClearOne = async (deadlineId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this feedback deadline?\n\nThis action cannot be undone."
    );

    if(!confirmed) return;

    try{
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `http://localhost:5000/api/feedback-deadline/clear-one/${deadlineId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.error || "Failed to clear the deadline");
      }

      setSuccess(data.message);

      //refresh table
      fetchDeadlines();
    }
    catch(err){
      setError(err.message);
    }
    finally{
      setLoading(false);
    }

  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const token =
        localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:5000/api/feedback-deadline",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
            Authorization: `Bearer ${localStorage.getItem(
              "token"
            )}`,
          },
          body: JSON.stringify({
            academicYear: form.academicYear,
            program: form.program,
            semester: String(
              form.semester
            ),
            deadline: form.deadline,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Failed to save deadline"
        );
      }

      setSuccess(
        data.message ||
          "Feedback deadline saved successfully"
      );

      setForm({
        academicYear: getAcademicYear(),
        program: "All",
        semester: "EVEN",
        deadline: "",
      });

      fetchDeadlines();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="feedback-container">
      <div className="header">
        <h1>
          Feedback Deadline Management
        </h1>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <form
        className="deadline-form"
        onSubmit={handleSubmit}
      >
        <div className="filter-group">
          <label>Academic Year</label>

          <select
            name="academicYear"
            value={form.academicYear}
            onChange={handleChange}
          >
            {academicYears.map((academicYear) => (
              <option
                key={academicYear}
                value={academicYear}
              >
                {academicYear}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Semester</label>

          <select
            name="semester"
            value={form.semester}
            onChange={handleChange}
          >
            {semesterType.map((sem) => (
              <option
                key={sem}
                value={sem}
              >
                {sem}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Program</label>

          <select
            name="program"
            value={form.program}
            onChange={handleChange}
          >
            {programs.map((program) => (
              <option
                key={program}
                value={program}
              >
                {program === "All" ? "All programs" : program}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Deadline</label>

          <input
            type="date"
            name="deadline"
            value={form.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          className="save-btn"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : "Save Deadline"}
        </button>
      </form>

      <div className="info-card">
        <h3>Selected Schedule</h3>
                
        <p>
          <strong>Academic Year:</strong> {form.academicYear}
        </p>
                
        <p>
          <strong>Program:</strong>{" "}
          {form.program === "All"
            ? "All Programs"
            : form.program}
        </p>
          
        <p>
          <strong>Semester Type:</strong> {form.semester}
        </p>
          
        <p>
          This deadline will be applied to all{" "}
          <strong>{form.semester}</strong> semesters in the{" "}
          <strong>{form.academicYear}</strong> academic year
          for{" "}
          <strong>
            {form.program === "All"
              ? "all programs"
              : form.program}
          </strong>.
        </p>
      </div>

      <div className="deadline-table-container">
  <div className="deadline-table-header">
  <h3>Active Feedback Deadlines</h3>

  <button
    className="clear-all-btn"
    onClick={handleClearAll}
    disabled={loading}
  >
    Clear All
  </button>
</div>

  {deadlines.length === 0 ? (
    <p>No active deadlines found.</p>
  ) : (
    <table className="deadline-table">
      <thead>
        <tr>
          <th>Academic Year</th>
          <th>Program</th>
          <th>Semester</th>
          <th>Deadline</th>
          <th>Status</th>
          <th>Created On</th>
          <th>Actions</th>
        </tr>
      </thead>

      <tbody>
        {deadlines.map((deadline) => (
          <tr key={deadline._id}>
            <td>{deadline.academicYear}</td>

            <td>{deadline.program || "All"}</td>

            <td>{deadline.semester}</td>

            <td>
              {new Date(deadline.deadline).toLocaleDateString("en-IN")}
            </td>

            <td>
              <span
                className={
                  deadline.isActive
                    ? "status-active"
                    : "status-inactive"
                }
              >
                {deadline.isActive ? "Active" : "Closed"}
              </span>
            </td>

            <td>
              {new Date(deadline.createdAt).toLocaleDateString("en-IN")}
            </td>
            <td>
              <button
                className="delete-btn"
                onClick={() => handleClearOne(deadline._id)}
              >
                <FaTrashAlt />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )}
</div>

    </div>
  );
};

export default FeedbackDeadline;