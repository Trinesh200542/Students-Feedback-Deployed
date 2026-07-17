import express from "express";
import Course from "../models/course.js";
import CourseFacultyAssignment from "../models/courseFacultyAssignment.js";
import multer from "multer";
import { parse } from "csv-parse";
import fs from "fs";
import { requireRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// // Get all courses (active, inactive)
// router.get("/",verifyToken, requireRole("admin"), async (req, res) => {
//   try {
//     const courses = await Course.find().sort({
//       program: 1,
//       branch: 1,
//       semester: 1,
//       code: 1,
//     });
//     res.status(200).json(courses);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// Get all active courses
router.get("/active",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const courses = await Course.find({ isActive: true }).sort({
      semester: 1,
      code: 1,
    });

    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all retired courses
router.get("/retired",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const courses = await Course.find({ isActive: false }).sort({
      retiredAt: -1,
    });
    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { status = "active" } = req.query;

    let query = {};

    if (status === "active") {
      query.isActive = true;
    } else if (status === "retired") {
      query.isActive = false;
    }

    const courses = await Course.find(query).sort({
      program: 1,
      semester: 1,
      branch: 1,
      code: 1,
    });

    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reactivate course
router.patch(
  "/:id/reactivate",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const course = await Course.findOneAndUpdate(
        {
          _id: req.params.id,
          isActive: false,
        },
        {
          $set: {
            isActive: true,
            retiredAt: null,
          },
        },
        { new: true }
      );

      if (!course) {
        return res.status(404).json({
          error: "Retired course not found",
        });
      }

      res.status(200).json({
        message: "Course reactivated successfully",
        course,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Get branches by program
router.get("/program/:program",verifyToken, async (req, res) => {
  try {
    const branches = await Course.distinct("branch", { program: req.params.program, isActive: true, });
    res.status(200).json(branches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get active courses by semester
router.get("/semester/:semester",verifyToken, async (req, res) => {
  try {
    const courses = await Course.find({ semester: req.params.semester, isActive: true, });
    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get active courses by program, branch and semester
router.get("/program/:program/branch/:branch/semester/:semester",verifyToken, async (req, res) => {
  try {
    const { program, branch, semester } = req.params;

    const courses = await Course.find({ program, branch, semester: Number(semester), isActive: true, });
    res.status(200).json(courses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get any course by id
router.get("/:id",verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    res.status(200).json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update course (active only and not found in coursefacultyassignments)
router.put("/:id",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { name, code, semester, program, branch } = req.body;

    //check whether the course is already assigned
    const assignmentExists = await CourseFacultyAssignment.exists({
      course: String(req.params.id),
    });

    if(assignmentExists){
      return res.status(400).json({
        error: "This course has been assigned and cannot be updated",
      })
    }

    const course = await Course.findOneAndUpdate(
      {
        _id: req.params.id,
        isActive: true,
      },
      { name, code, semester, program, branch },
      { new: true }
    );
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(200).json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete course (Soft Delete)
router.delete("/:id",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id, 
      { isActive: false, retiredAt: new Date()},
      { new: true}
    );
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    
    // Never Delete related assignments
    // const deletedAssignments = await CourseFacultyAssignment.deleteMany({ course: String(course._id) });
    
    res.status(200).json({ 
      message: "Course retired successfully",
      course,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk delete courses by program and semester (Soft Delete)
router.delete("/program/:program/semester/:semester",verifyToken, requireRole("admin"), async (req, res) => {
  try {

    const { program, semester } = req.params;

    // const courses = await Course.find({ program: program, semester: semester });
    // const courseCodes = courses.map(course => String(course._id));
    
    // // Never Delete related assignments for all courses in this semester
    // const deletedAssignments = await CourseFacultyAssignment.deleteMany({ 
    //   course: { $in: courseCodes } 
    // });
    
    const result = await Course.updateMany(
      { program, semester: Number(semester), isActive: true, },
      {
        $set:{
          isActive: false,
          retiredAt: new Date(),
        },
      }
    );
    
    if (result.modifiedCount === 0) {
      return res.status(404).json({
        error: "No active courses found for the selected program and semester.",
      });
    }

    return res.status(200).json({
      message: `${result.modifiedCount} course(s) retired from program ${program} semester ${semester} successfully.`,
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

// Bulk upload courses from CSV
router.post("/upload-csv",verifyToken, requireRole("admin"), upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  
  const courses = [];
  const headers = [
    "code", "name", "program", "branch", "semester",
  ];
  
  // Helper function to delete file
  const deleteFile = () => {
    try {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
        console.log(`Deleted file: ${req.file.path}`);
      }
    } catch (err) {
      console.error(`Error deleting file ${req.file.path}:`, err);
    }
  };

  fs.createReadStream(req.file.path)
    .pipe(parse({ columns: true, trim: true }))
    .on("data", (row) => {
      const courseData = {};
      headers.forEach((header) => {
        if (row[header] !== undefined) {

          if (header === "semester") {
            courseData[header] = Number(row[header]);
          }
          else if (
            header === "code" ||
            header === "program" ||
            header === "branch"
          ) {
            courseData[header] = String(row[header]).trim();
          } 
          else {
            courseData[header] = row[header].trim();
          }
        }
      });
      courses.push(courseData);
    })
    .on("end", async () => {
      try {
        const savedCourses = [];

        for (const course of courses) {
          const saved = await Course.findOneAndUpdate(
            { code: course.code,
              branch: course.branch
            },
            {
              $set: {
                name: course.name,
                program: course.program,
                branch: course.branch,
                semester: course.semester,
              
                // Reactivate if previously retired
                isActive: true,
                retiredAt: null,
              },
            },
            {
              new: true,
              upsert: true,
              runValidators: true,
            }
          );
          savedCourses.push(saved);
        }

        deleteFile(); // Delete file on success
        res
          .status(201)
          .json({ 
            message: "Courses uploaded", courses: savedCourses,
          });
      } catch (err) {
        deleteFile(); // Delete file on database error
        console.error("Database error:", err);
        res.status(500).json({ error: err.message });
      }
    })
    .on("error", (err) => {
      deleteFile(); // Delete file on parse error
      console.error("CSV parse error:", err);
      res.status(500).json({ error: err.message });
    });
});

export default router;

    