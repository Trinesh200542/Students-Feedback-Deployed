import React, { useEffect, useState } from "react";
import styles from "./ElectiveCourses.module.css";
import { apiAxios } from "../../../utils/api";

const AllElectiveCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [editId, setEditId] = useState(null);
  const [courseFilter, setCourseFilter] = useState({
    active: false,
    retired: false,
    all: true,
  });
  const [editForm, setEditForm] = useState({
    code: "",
    name: "",
    semester: "",
    program: "",
    branch: "",
  });
  const [filters, setFilters] = useState({ code: "", name: "", semester: "", program: "", branch: "" });

  useEffect(() => {
    fetchCourses();
  }, [courseFilter]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await apiAxios().get(`/electives?status=${getStatusFilter()}`);

      setCourses(res.data);
      setError("");
    } catch (err) {
      console.log(err);
      alert("Failed to fetch elective courses");
    } finally {
      setLoading(false);
    }
  };

  const getStatusFilter = () => {
    if (courseFilter.all) return "all";

    if (courseFilter.active && !courseFilter.retired)
        return "active";

    if (!courseFilter.active && courseFilter.retired)
        return "retired";

    return "all";
  };

  const handleEdit = (course) => {
    setEditId(course._id);
    setEditForm({
      code: course.code,
      name: course.name,
      semester: course.semester,
      program: course.program,
      branch: course.branch,
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (course) => {
    try {
      await apiAxios().put(`/electives/update-elective/${course._id}`, editForm);
      setEditId(null);
      fetchCourses();
    } catch (err) {
      console.log(err);
      alert("Failed to update course");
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
          `/electives/${courseId}/elective-course/reactivate`
        );
      
        setSuccess(response.data.message);
      
        fetchCourses();
      } catch (err) {
        setError(
          err.response?.data?.error || "Failed to reactivate course."
        );
      }
    };
  

  const handleDelete = async (course) => {
    if (
      !window.confirm(
        "Retire this elective course?\n\nStudent elective selections will be removed, but faculty assignments will remain."
      )
    ) {
        return;
    }
      try {
        setError("");
        setSuccess("");

        const response = await apiAxios().delete(
          `/electives/${course._id}`
        );

        setSuccess(response.data.message);

        fetchCourses();
      } catch (err) {
          setError(
            err.response?.data?.error ||
            "Failed to retire elective course."
          );
      }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const filteredCourses = courses.filter((c) => {
    return (
      (filters.code === "" ||
        c.code.toLowerCase().includes(filters.code.toLowerCase())) &&
      (filters.name === "" ||
        c.name.toLowerCase().includes(filters.name.toLowerCase())) &&
      (filters.semester === "" ||
        String(c.semester) === String(filters.semester)) &&
      (filters.program === "" ||
        c.program.toLowerCase().includes(filters.program.toLowerCase())) &&
      (filters.branch === "" ||
        c.branch.toLowerCase().includes(filters.branch.toLowerCase()))
    );
  });

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>All Elective Courses</h1>
      {error && <div className="error-message">{error}</div>}
      <div
        className={styles.filters}
        style={{ marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap" }}
      >
        <input
          type="text"
          name="code"
          placeholder="Filter by Code"
          value={filters.code}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="name"
          placeholder="Filter by Name"
          value={filters.name}
          onChange={handleFilterChange}
        />
        <input
          type="number"
          name="semester"
          placeholder="Filter by Semester"
          value={filters.semester}
          onChange={handleFilterChange}
          min={1}
          max={8}
        />
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Program</th>
              <th>Branch</th>
              <th>Code</th>
              <th>Name</th>
              <th>Semester</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCourses.map((course) => (
              <tr key={course._id}>
                {editId === course._id ? (
                  <>
                    <td>{course.program}</td>
                    <td>{course.branch}</td>
                    <td>
                      <input
                        name="code"
                        value={editForm.code}
                        onChange={handleEditChange}
                        required
                      />
                    </td>
                    <td>
                      <input
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                        required
                      />
                    </td>
                    <td>
                      <input
                        name="semester"
                        type="number"
                        min={1}
                        max={8}
                        value={editForm.semester}
                        onChange={handleEditChange}
                        required
                      />
                    </td>
                    <td>
                      <button
                        onClick={() => handleUpdate(course)}
                        style={{ marginRight: 8 }}
                      >
                        Save
                      </button>
                      <button onClick={() => setEditId(null)}>Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{course.program}</td>
                    <td>{course.branch}</td>
                    <td>{course.code}</td>
                    <td>{course.name}</td>
                    <td>{course.semester}</td>
                    <td>
                      {course.isActive ? (
                        <span className="activeBadge">Active</span>
                      ) : (
                        <span className="retiredBadge">Retired</span>
                      )}
                    </td>
                    <td>
                      { course.isActive ? (
                        <div>
                          <button
                            onClick={() => handleEdit(course)}
                            className="edit-btn"
                            style={{ marginRight: 8 }}
                          >
                            Edit
                          </button>
                          <button className="delete-btn" onClick={() => handleDelete(course)}>
                            Retire
                          </button>
                        </div>
                        ):(
                          <button
                            className="reactivate-btn"
                            onClick={() => handleReactivate(course._id)}
                          >
                            Reactivate
                          </button>
                        )}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AllElectiveCourses;
