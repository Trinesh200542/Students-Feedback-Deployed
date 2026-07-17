import React, { useEffect, useState } from "react";
import styles from "./assigncourses.module.css";
import { apiFetch } from "../../../utils/api";
import { apiAxios } from "../../../utils/api";
import { getAcademicYear } from "../../../utils/getAcademicYear";
import { generateAcademicYears } from "../../../utils/generateAcademicYears";

const AssignElectiveFaculties = () => {

  const [assignments, setAssignments] = useState([]);
  const [electiveCourses, setElectiveCourses] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    academicYear: getAcademicYear(),
    program: "",
    branch: "",
    electiveCourse: "",
    faculty: "",
    batch: 1,
  });

  const programs = ["UG","PG"];

  const [editingAssignment, setEditingAssignment] = useState(null);


    useEffect(() => {
      const fetchAcademicYears = async () => {
        try {
          const res = await apiAxios().get("/electiveCourseFacultyAssignment/elective-academic-years");
  
          const electiveAssignmentYears = res.data || [];
          const generatedYears = generateAcademicYears(5);
  
          const allYears = [...new Set([
            ...electiveAssignmentYears,
            ...generatedYears,
          ])].sort((a, b) => b.localeCompare(a));
  
          setAcademicYears(allYears);
  
          setForm(prev => ({
            ...prev,
            academicYear:
              prev.academicYear || allYears[0],
          }));
        } catch (err) {
          console.error(err);
        }
      };
  
      fetchAcademicYears();
    }, []);
  

  useEffect(() => {
    fetchFaculties();
    fetchAssignments();
  }, []);

  useEffect(() => {
    fetchBranches(form.program);
  }, [form.program]);

  useEffect(() => {
    if(form.branch) {
      fetchElectiveCourses(form.program, form.branch);
    }
  }, [form.program, form.branch]);

  const fetchBranches = async (program) => {
    try{
      const res = await apiFetch(
        `http://localhost:5000/api/electives/program/${program}`
      );

      const data = await res.json();

      setBranches(data);

      if(data.length > 0){
        setForm((prev) => ({
          ...prev,
          branch: data[0],
        }));
      } else{
        setForm((prev) => ({
          ...prev,
          branch: "",
        }));
      }
    } catch {
      setBranches([]);
    }
  };

  const fetchElectiveCourses = async (program, branch) => {
    try {
      const res = await apiFetch(
        `http://localhost:5000/api/electives/program/${program}/branch/${branch}`
      );

      const data = await res.json();

      setElectiveCourses(data);

      if (data.length > 0) {
        setForm(prev => ({
          ...prev,
          electiveCourse: data[0]._id,
        }));
      } else {
        setForm(prev => ({
          ...prev,
          electiveCourse: "",
        }));
      }

    } catch (err) {
      setElectiveCourses([]);
    }
  };

  const fetchFaculties = async () => {
    try {
      const res = await apiFetch("http://localhost:5000/api/faculties");
      const data = await res.json();
      setFaculties(data);
    } catch (err) {
      setFaculties([]);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await apiFetch("http://localhost:5000/api/electiveCourseFacultyAssignment");
      const data = await res.json();
      setAssignments(data);
    } catch (err) {
      setAssignments([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
      if (name === "academicYear") {
        setForm((prev) => ({
          ...prev,
          academicYear: value,
        }));
      }

      if (name === "program") {
        setForm((prev) => ({
          ...prev,
        program: value,
        branch: "",
        electiveCourse: "",
      }));

      fetchBranches(value);
      return;
    }

    if (name === "branch") {
      setForm((prev) => ({
        ...prev,
        branch: value,
        electiveCourse: "",
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value, 
    }));
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    if (!form.electiveCourse || !form.faculty || !form.academicYear) {
      setError("Please select both elective course and faculty");
      setLoading(false);
      return;
    }
    const payload = {
      academicYear: form.academicYear,
      program: form.program,
      branch: form.branch,
      electiveCourse: form.electiveCourse,
      faculty: form.faculty,
      batch: form.batch,
    };
    try {
      const response = await apiFetch(
        "http://localhost:5000/api/electiveCourseFacultyAssignment/assign",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (response.ok) {
        setSuccess("Faculty assigned to elective course successfully!");
        setForm({ academicYear: getAcademicYear(), program: "", branch: "", electiveCourse: "", faculty: "", batch: 1 });
        fetchAssignments();
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to assign faculty");
      }
    } catch (err) {
      setError("An error occurred while assigning faculty");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (assignmentId) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await apiFetch(
        `http://localhost:5000/api/electiveCourseFacultyAssignment/${assignmentId}`,
        { method: "DELETE" }
      );
      if (response.ok) {
        setSuccess("Assignment deleted successfully!");
        fetchAssignments();
      } else {
        setError("Failed to delete assignment");
      }
    } catch (err) {
      setError("An error occurred while deleting assignment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.assignCoursesWrapper}>
      <h2 className={styles.assignCoursesTitle}>Assign Faculties to Elective Courses</h2>
      <form className={styles.assignCoursesForm} onSubmit={handleAssign}>
        <div>
          <label>Academic Year:</label>
          <select
            name="academicYear"
            value={form.academicYear}
            onChange={handleChange}
            required
          >
            <option value="">Select academic year</option>
            {academicYears.map(academicYear => (
              <option key={academicYear} value={academicYear}>
                {academicYear}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Program:</label>
          <select
            name="program"
            value={form.program}
            onChange={handleChange}
            required
          >
            <option value="">Select program</option>
            {programs.map(program => (
              <option key={program} value={program}>
                {program}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Branch:</label>
          <select
            name="branch"
            value={form.branch}
            onChange={handleChange}
            required
          >
            <option value="">Select branch</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Elective Course:</label>
          <select
            name="electiveCourse"
            value={form.electiveCourse}
            onChange={handleChange}
            required
          >
            <option value="">Select Elective Course</option>
            {electiveCourses.map((course) => (
              <option key={course._id} value={course._id}>
                {course.code} - {course.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Faculty:</label>
          <select
            name="faculty"
            value={form.faculty}
            onChange={handleChange}
            required
          >
            <option value="">Select Faculty</option>
            {faculties.map((faculty) => (
              <option key={faculty._id} value={faculty._id}>
                {faculty.name} ({faculty.designation})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>Batch:</label>
          <select
            name="batch"
            value={form.batch}
            onChange={handleChange}
            required
          >
            {[1, 2, 3, 4, 5].map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={styles.assignCoursesButton} disabled={loading}>
          {loading ? "Assigning..." : "Assign Faculty"}
        </button>
        {error && <div className={styles.errorMsg}>{error}</div>}
        {success && <div className={styles.successMsg}>{success}</div>}
      </form>
      <h3 style={{marginTop: '2rem'}}>Current Elective Course-Faculty Assignments</h3>
      <table className={styles.assignCoursesTable}>
        <thead>
          <tr>
            <th>Academic Year</th>
            <th>Program</th>
            <th>Branch</th>
            <th>Semester</th>
            <th>Elective Course</th>
            <th>Faculty</th>
            <th>Batch</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((assignment) => (
            <tr key={assignment._id}>
              <td>{assignment.academicYear}</td>
              <td>{assignment.electiveCourse?.program}</td>
              <td>{assignment.electiveCourse?.branch}</td>
              <td>{assignment.electiveCourse?.semester}</td>
              <td>{assignment.electiveCourse?.code} - {assignment.electiveCourse?.name}</td>
              <td>{assignment.faculty?.name} ({assignment.faculty?.designation})</td>
              <td>{assignment.batch}</td>
              <td>
                <button
                  className={styles.assignCoursesButton}
                  style={{background: '#e74c3c', color: '#fff', padding: '0.4rem 1.2rem'}}
                  onClick={() => handleDelete(assignment._id)}
                  disabled={loading}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AssignElectiveFaculties; 