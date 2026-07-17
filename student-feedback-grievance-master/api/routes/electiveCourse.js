import express from "express";
import ElectiveCourse from "../models/electiveCourse.js";
import multer from "multer";
import { parse } from "csv-parse";
import fs from "fs";
import ElectiveCourseFacultyAssignment from "../models/electiveCourseFacultyAssignment.js";
import ElectiveStudentAssignment from "../models/electiveStudentAssignment.js";
import { requireRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// // Get all Electives
// router.get("/",verifyToken, requireRole("admin"), async (req, res) => {
//   try {
//     const electiveCourses = await ElectiveCourse.find();
//     return res.status(200).json(electiveCourses);
//   } catch (err) {
//     return res.status(500).json({ err: err.message });
//   }
// });

// Get all Electives
router.get("/", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const { status = "active" } = req.query;

    let query = {};

    if (status === "active") {
      query.isActive = true;
    } else if (status === "retired") {
      query.isActive = false;
    }

    const electiveCourses = await ElectiveCourse.find(query).sort({
      program: 1,
      semester: 1,
      branch: 1,
      code: 1,
    });

    res.status(200).json(electiveCourses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all active courses
router.get("/active",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const electiveCourses = await ElectiveCourse.find({ isActive: true }).sort({
      semester: 1,
      code: 1,
    });

    res.status(200).json(electiveCourses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all retired courses
router.get("/retired",verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const electiveCourses = await ElectiveCourse.find({ isActive: false }).sort({
      retiredAt: -1,
    });
    res.status(200).json(electiveCourses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Reactivate elective course
router.patch(
  "/:id/elective-course/reactivate",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const electiveCourse = await ElectiveCourse.findOneAndUpdate(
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

      if (!electiveCourse) {
        return res.status(404).json({
          error: "Retired elective course not found",
        });
      }

      res.status(200).json({
        message: "Elective Course reactivated successfully",
        electiveCourse,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// update the elective Courses
router.put("/update-elective/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const courseId = req.params.id;
    const updatedCourse = await ElectiveCourse.findByIdAndUpdate(courseId, req.body, { new: true });
    return res.status(200).json(updatedCourse);
  } catch (err) {
    return res.status(500).json({ err: err.message });
  }
});

// Get branches by program
router.get("/program/:program", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const branches = await ElectiveCourse.distinct("branch", {
      program: req.params.program,
    });

    res.status(200).json(branches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get electives by program and branch
router.get(
  "/program/:program/branch/:branch",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { program, branch } = req.params;

      const electives = await ElectiveCourse.find({
        program,
        branch,
      });

      res.status(200).json(electives);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// Bulk upload courses from CSV
router.post(
  "/upload-csv",
  verifyToken,
  requireRole("admin"),
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const courses = [];
    const headers = ["code", "name", "semester", "program", "branch"];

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
            else {
              courseData[header] = String(row[header]);
            }
          }
        });
        courses.push(courseData);
      })
      .on("end", async () => {
        try {
          const savedCourses = [];
            for (const course of courses) {
              const saved = await ElectiveCourse.findOneAndUpdate(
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
              message: "Elective Courses uploaded",
              electiveCourses: savedCourses,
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
  }
);

// Soft Delete an elective course
router.delete("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const courseId = req.params.id;
    // Retire the elective course
    const electCourse = await ElectiveCourse.findByIdAndUpdate(
    req.params.id, 
      { isActive: false, retiredAt: new Date()},
      { new: true}
    );
    if (!electCourse) {
      return res.status(404).json({ error: "Elective course not found" });
    }
    // // Never Delete all faculty assignments for this course
    // await ElectiveCourseFacultyAssignment.deleteMany({
    //   electiveCourse: courseId,
    // });

    // Delete all student assignments for this course
    await ElectiveStudentAssignment.updateMany(
      {},
      { $pull: { electives: { electiveCourse: courseId } } }
    );
    res
      .status(200)
      .json({ message: "Elective course and all related assignments have been retired/removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
