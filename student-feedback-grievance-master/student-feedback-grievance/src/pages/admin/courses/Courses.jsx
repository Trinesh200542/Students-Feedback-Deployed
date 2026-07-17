import React, { useState, useEffect } from "react";
import "./Courses.css";
import {
  FaCheckCircle,
  FaArchive,
  FaLayerGroup,
} from "react-icons/fa";
import { apiAxios, apiFetch } from '../../../utils/api';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [filteredCourses, setFilteredCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Filter states
  const [nameFilter, setNameFilter] = useState("");
  const [codeFilter, setCodeFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [programFilter, setProgramFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState({
    active: true,
    retired: false,
    all: false,
  });

  // Edit states
  const [editingCourse, setEditingCourse] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    semester: "",
    program: "",
    branch: "",
  });

  // Bulk delete state
  const [bulkDeleteSemester, setBulkDeleteSemester] = useState("");
  const [bulkDeleteProgram, setBulkDeleteProgram] = useState("");
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, [courseFilter]);


  useEffect(() => {
    filterCourses();
  }, [courses, nameFilter, codeFilter, semesterFilter, programFilter, branchFilter]);


  //   const fetchCourses = async () => {
  //   const res = await apiAxios().get(`/courses?status=${courseFilter}`);
  //   setCourses(res.data);
  // };

  const getStatusFilter = () => {
    if (courseFilter.all) return "all";

    if (courseFilter.active && !courseFilter.retired)
      return "active";

    if (!courseFilter.active && courseFilter.retired)
      return "retired";

    return "all";
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      // const response = await apiFetch("http://localhost:5000/api/courses");
      // if (!response.ok) {
      //   throw new Error("Failed to fetch courses");
      // }
      // const data = await response.json();
      // setCourses(data);

      const res = await apiAxios().get(`/courses?status=${courseFilter}`);
      setCourses(res.data);
      setError("");
    } catch (err) {
      setError("Failed to fetch courses");
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterCourses = () => {
    let filtered = courses;

    if (nameFilter) {
      filtered = filtered.filter((course) =>
        course.name.toLowerCase().includes(nameFilter.toLowerCase())
      );
    }

    if (codeFilter) {
      filtered = filtered.filter((course) =>
        course.code.toLowerCase().includes(codeFilter.toLowerCase())
      );
    }

    if (semesterFilter && semesterFilter !== "") {
      filtered = filtered.filter(
        (course) => course.semester === parseInt(semesterFilter)
      );
    }

    if (programFilter) {
      filtered = filtered.filter((course) =>
        course.program.toLowerCase().includes(programFilter.toLowerCase())
      );
    }
    
    if (branchFilter) {
      filtered = filtered.filter((course) =>
        course.branch.toLowerCase().includes(branchFilter.toLowerCase())
      );
    }    
    setFilteredCourses(filtered);
  };

  const handleFilterChange = (type) => {
    if (type === "active") {
      if (courseFilter.active && !courseFilter.retired) {
        // Don't allow all filters to become unchecked
        return;
      }

      const active = !courseFilter.active;
      const retired = courseFilter.retired;

      setCourseFilter({
        active,
        retired,
        all: active && retired,
      });

      return;
    }

    if (type === "retired") {
      if (courseFilter.retired && !courseFilter.active) {
        return;
      }

      const active = courseFilter.active;
      const retired = !courseFilter.retired;

      setCourseFilter({
        active,
        retired,
        all: active && retired,
      });

      return;
    }

    // "All" clicked
    setCourseFilter({
      active: true,
      retired: true,
      all: true,
    });
  };

  const handleEdit = (course) => {
    setEditingCourse(course._id);
    setEditForm({
      name: course.name,
      code: course.code,
      semester: course.semester,
      program: course.program,
      branch: course.branch,
    });
  };

  const handleUpdate = async () => {
    try {
      const response = await apiFetch(
        `http://localhost:5000/api/courses/${editingCourse}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editForm),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update course");
      }

      setEditingCourse(null);
      setEditForm({ name: "", code: "", semester: "", program: "", branch: "", });
      fetchCourses();
    } catch (err) {
      setError("Failed to update course");
      console.error("Error updating course:", err);
    }
  };

  const handleDelete = async (courseId) => {
    if (!window.confirm("Are you sure you want to Retire this course?")) return;

      try {
        const response = await apiAxios().delete(`/courses/${courseId}`);

        setSuccess(response.data.message);

        fetchCourses();
      } catch (err) {
        console.error("Error deleting course:", err);
        setError(
          err.response?.data?.error ||
          "Failed to retire course");
      }
  };

  const handleBulkDelete = async () => {
    if (!bulkDeleteProgram || !bulkDeleteSemester) {
      setError("Please select a program and semester");
      return;
    }

    if (
      window.confirm(
        `Are you sure you want to retire all courses from program ${bulkDeleteProgram} semester ${bulkDeleteSemester}?`
      )
    ) {
      try {
        const response = await apiFetch(
          `http://localhost:5000/api/courses/program/${bulkDeleteProgram}/semester/${bulkDeleteSemester}`,
          {
            method: "DELETE",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to retire courses");
        }

        setSuccess(response.message);

        setShowBulkDeleteModal(false);
        setBulkDeleteProgram("");
        setBulkDeleteSemester("");
        fetchCourses();
      } catch (err) {
        setError("Failed to retire courses");
        console.error("Error bulk retiring courses:", err);
      }
    }
  };

  const handleReactivate = async (courseId) => {
    if (
      !window.confirm(
        "Reactivate this course?\n\nThe course will again be available for future assignments."
      )
    ) {
      return;
    }
  
    try {
      setError("");
      setSuccess("");
    
      const response = await apiAxios().patch(
        `/courses/${courseId}/reactivate`
      );
    
      setSuccess(response.data.message);
    
      fetchCourses();
    } catch (err) {
      setError(
        err.response?.data?.error || "Failed to reactivate course."
      );
    }
  };

  const cancelEdit = () => {
    setEditingCourse(null);
    setEditForm({ name: "", code: "", semester: "", program: "", branch: "", });
  };

  if (loading) {
    return <div className="loading">Loading courses...</div>;
  }

  return (
    <div className="courses-container">
      <div className="header">
        <h1>Course Management</h1>
        <button
          className="bulk-delete-btn"
          onClick={() => setShowBulkDeleteModal(true)}
        >
          Bulk Retire by Semester
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
<div className="filters">

  {/* First Row */}
  <div className="filter-grid">

    <div className="filter-item">
      <label>Search by Name:</label>
      <input
        type="text"
        placeholder="Course name..."
        value={nameFilter}
        onChange={(e) => setNameFilter(e.target.value)}
      />
    </div>

    <div className="filter-item">
      <label>Search by Code:</label>
      <input
        type="text"
        placeholder="Course code..."
        value={codeFilter}
        onChange={(e) => setCodeFilter(e.target.value)}
      />
    </div>

    <div className="filter-item">
      <label>Filter by Program:</label>
      <select
        value={programFilter}
        onChange={(e) => setProgramFilter(e.target.value)}
      >
        <option value="">All Programs</option>
        {["UG", "PG"].map((prg) => (
          <option key={prg} value={prg}>
            {prg}
          </option>
        ))}
      </select>
    </div>

    <div className="filter-item">
      <label>Filter by Semester:</label>
      <select
        value={semesterFilter}
        onChange={(e) => setSemesterFilter(e.target.value)}
      >
        <option value="">All Semesters</option>
        {[1,2,3,4,5,6,7,8].map((sem) => (
          <option key={sem} value={sem}>
            Semester {sem}
          </option>
        ))}
      </select>
    </div>
    </div>

    <div className="status-filter">
      <span className="status-title">
            Status
      </span>
      {/* Second Row */}
      <div className="filter-chip-row">

        <label className="filter-chip">
          <input
            type="radio"
            checked={courseFilter === "active"}
            onChange={() => setCourseFilter("active")}
          />
          <span>
            <FaCheckCircle />
            Active
          </span>
        </label>

        <label className="filter-chip">
          <input
            type="radio"
            checked={courseFilter === "retired"}
            onChange={() => setCourseFilter("retired")}
          />
          <span>
            <FaArchive />
            Retired
          </span>
        </label>

        <label className="filter-chip">
          <input
            type="radio"
            checked={courseFilter === "all"}
            onChange={() => setCourseFilter("all")}
          />
          <span>
            <FaLayerGroup />
            All
          </span>
        </label>

      </div>
      </div>

    </div>
      {/* Courses Table */}
      <div className="table-container">
        <table className="courses-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Program</th>
              <th>Branch</th>
              <th>Name</th>
              <th>Code</th>
              <th>Semester</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCourses.map((course, i) => (
              <tr key={course._id}>
                <td>{i + 1} </td>
                <td>
                  {editingCourse === course._id ? (
                    <input
                      type="text"
                      value={editForm.program}
                      onChange={(e) =>
                        setEditForm({ ...editForm, program: e.target.value })
                      }
                    />
                  ) : (
                    course.program
                  )}
                </td>
                <td>
                  {editingCourse === course._id ? (
                    <input
                      type="text"
                      value={editForm.branch}
                      onChange={(e) =>
                        setEditForm({ ...editForm, branch: e.target.value })
                      }
                    />
                  ) : (
                    course.branch
                  )}
                </td>
                <td>
                  {editingCourse === course._id ? (
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, name: e.target.value })
                      }
                    />
                  ) : (
                    course.name
                  )}
                </td>
                <td>
                  {editingCourse === course._id ? (
                    <input
                      type="text"
                      value={editForm.code}
                      onChange={(e) =>
                        setEditForm({ ...editForm, code: e.target.value })
                      }
                    />
                  ) : (
                    course.code
                  )}
                </td>
                <td>
                  {editingCourse === course._id ? (
                    <select
                      value={editForm.semester}
                      onChange={(e) =>
                        setEditForm({ ...editForm, semester: e.target.value })
                      }
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                        <option key={sem} value={sem}>
                          {sem}
                        </option>
                      ))}
                    </select>
                  ) : (
                    course.semester
                  )}
                </td>
                <td>
                  {course.isActive ? (
                    <span className="activeBadge">Active</span>
                  ) : (
                    <span className="retiredBadge">Retired</span>
                  )}
                </td>
                <td>
                  {editingCourse === course._id ? (
                    <div className="action-buttons">
                      <button onClick={handleUpdate} className="save-btn">
                        Save
                      </button>
                      <button onClick={cancelEdit} className="cancel-btn">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="action-buttons">
                      {course.isActive ? (
                        <div className="action-buttons">
                          <button
                            disabled={!course.isActive}
                            onClick={() => handleEdit(course)}
                            className="edit-btn"
                          >
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(course._id)}
                          >
                            Retire
                          </button>
                        </div>
                      ) : (
                        <button
                          className="reactivate-btn"
                          onClick={() => handleReactivate(course._id)}
                        >
                          Reactivate
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bulk Delete Modal */}
      {showBulkDeleteModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Bulk Delete Courses by Semester</h3>
            <p>
              This will permanently delete all courses from the selected
              semester.
            </p>
            <div className="modal-content">
              <label>Select Program:</label>
              <select
                value={bulkDeleteProgram}
                onChange={(e) => setBulkDeleteProgram(e.target.value)}
              >
                <option value="">Choose program...</option>
                {["UG","PG"].map((prg) => (
                  <option key={prg} value={prg}>
                    {prg}
                  </option>
                ))}
              </select>
              <label>Select Semester:</label>
              <select
                value={bulkDeleteSemester}
                onChange={(e) => setBulkDeleteSemester(e.target.value)}
              >
                <option value="">Choose semester...</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>
            <div className="modal-actions">
              <button onClick={handleBulkDelete} className="delete-btn">
                Retire All
              </button>
              <button
                onClick={() => setShowBulkDeleteModal(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
