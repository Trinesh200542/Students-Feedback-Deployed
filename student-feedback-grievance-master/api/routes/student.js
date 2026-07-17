import express from "express";
import Student from "../models/student.js";
import User from "../models/user.js";
import StudentSemFeedbackStatus from "../models/studentSemFeedbackRecord.js";
import { updateStudentSemester } from "../utils/updateStudentSemester.js";
import { calculateSemester } from "../utils/calculateSemester.js";
import multer from "multer";
import { parse } from "csv-parse";
import fs from "fs";
import bcrypt from "bcrypt";
import { verifyToken, requireRole, requireRoles, allowSelfOrAdmin } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Protect all routes

// getSemester Function
function calculateLocalSemester(joinYear) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-based month

  // Treat July of join year as semester 1
  const joinStart = new Date(joinYear, 6); // July = month 6 (0-based)
  const monthsElapsed =
    (now.getFullYear() - joinStart.getFullYear()) * 12 +
    (now.getMonth() - joinStart.getMonth());

  // Every 6 months = 1 semester
  const semester = Math.floor(monthsElapsed / 6) + 1;

  return semester; // cap at 8
}

// get all students
router.get("/", verifyToken, requireRole("admin"), async (req, res) => {
  // Only admin can view all students
  try {
    const students = await Student.find();
    res.status(200).json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get student by id
router.get("/:id",verifyToken,requireRoles("student", "admin"),allowSelfOrAdmin(Student, 'id'),
  async (req, res) => {
    try {
      const student = await Student.findById(req.params.id);
      res.status(200).json(student);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// update student
router.put("/:id", verifyToken, requireRoles("admin", "student"), allowSelfOrAdmin(Student, '_id'), async (req, res) => {
  try {
      const allowedFields = [
        "name",
        "program",
        "branch",
        "batch",
        "joined_year",
      ];

      const updateData = {};

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          updateData[field] = req.body[field];
        }
      });

      const student = await Student.findByIdAndUpdate(
        req.params.id,
        { $set: updateData },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!student) {
        return res.status(404).json({
          error: "Student not found",
        });
      }

      res.status(200).json({
        message: "Student updated successfully",
        student,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        error: err.message,
      });
    }
});


// Update student semesters
router.post(
  "/update-semesters",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const students = await Student.find();

      let updated = 0;

      for (const student of students) {
        const changed = await updateStudentSemester(student);
        if (changed) updated++;
      }

      let msgText = "";

      if(updated === 0){
        msgText = `No changes in semester`;
      }else{
        msgText = `${updated} students updated successfully.`;
      }

      res.status(200).json({
        message: msgText,
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// delete student
router.delete("/:id", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    // also delete user and Sem-wise Feedback Records
    await User.findOneAndDelete({ id: student.id, role: "student" });
    await StudentSemFeedbackStatus.findOneAndDelete({ studentRef: student._id });

    res.status(200).json({
      message: "Student deleted successfully"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Bulk delete students by semester
router.delete("/program/:program/semester/:semester",verifyToken,requireRole("admin"),
  async (req, res) => {
    try {
      const { program, semester } = req.params;

      const studentsToDelete = await Student.find({
        program,
        current_semester: Number(semester),
      }).select("id");
      const studentIdsToDelete = studentsToDelete.map((s) => s.id);
      const studentRefIdsToDelete = studentsToDelete.map((s) => s._id);

      await StudentSemFeedbackStatus.deleteMany({
        studentRef: { $in: studentRefIdsToDelete },
      });

      // Delete corresponding users
      if (studentIdsToDelete.length > 0) {
        await User.deleteMany({
          id: { $in: studentIdsToDelete },
          role: "student",
        });
      }

      // Delete students
      const result = await Student.deleteMany({
        program,
        current_semester: Number(semester),
      });


      res.status(200).json({
        message: `${result.deletedCount} students deleted from program ${program} semester ${semester}`,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  }
);

// Bulk upload students from CSV
router.post("/upload-csv",verifyToken,requireRole("admin"),upload.single("file"),(req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const studentsToInsert = [];
    const allStudentIdsInCsv = [];

    const processFile = async () => {
      const parser = fs
        .createReadStream(req.file.path)
        .pipe(parse({ columns: true, trim: true }));

      parser.on("data", (row) => {
        // Only process the columns: id, name, batch, branch, program, joined_year
        const idValue = row["id"];
        const studentData = {
          id: idValue !== undefined ? String(idValue) : undefined,
          name: row["name"] || undefined,
          batch: row["batch"] || undefined,
          branch: row["branch"] || undefined,
          program: row["program"] || undefined,
          joined_year: row["joined_year"] || undefined,
          email: row["email"] || undefined,
          current_semester: calculateSemester(Number(row["joined_year"])),
        };

        if (studentData.id) {
          allStudentIdsInCsv.push(studentData.id);
          studentsToInsert.push(studentData);
        }
      });

      parser.on("end", async () => {
        try {
          // Find existing students from the CSV in one query
          const existingStudents = await Student.find({
            id: { $in: allStudentIdsInCsv },
          }).select("id");

          const existingStudentIds = new Set(
            existingStudents.map((s) => String(s.id))
          );

          // Filter out students that already exist
          const newStudents = studentsToInsert.filter(
            (student) => !existingStudentIds.has(String(student.id))
          );

          if (newStudents.length > 0) {
            const createdStudents = await Student.insertMany(newStudents, {
              ordered: false,
            });

            // Now, create user accounts for these new students
            const studentUsers = await Promise.all(
              createdStudents.map(async (student) => {
                const firstName = student.name.split(" ")[0].toLowerCase();
                const lastFourOfId = student.id.slice(-4);
                const plainPassword = `${firstName}${lastFourOfId}`;
                const hashedPassword = await bcrypt.hash(plainPassword, 10);

                return {
                  id: student.id,
                  name: student.name,
                  role: "student",
                  password: hashedPassword,
                  studentRef: student._id,
                };
              })
            );

            await User.insertMany(studentUsers, { ordered: false });

            // await StudentSemFeedbackStatus.insertMany();
            const studentFeedbackStatuses = createdStudents.map((student) => {

              const totalSemesters = student.program === "PG"? 4 : 8;

              return{
              studentRef: student._id,

              studentSemFeedback: Array.from({ length: totalSemesters }, (_, i) => {
                const semester = i + 1;

                // Semesters 1&2 -> joined year
                // Semesters 3&4 -> joined year +1
                // Semesters 5&6 -> joined year +2
                // Semesters 7&8 -> joined year +3
                const startYear =
                  Number(student.joined_year) + Math.floor(i / 2);

                const endYear = String(startYear + 1).slice(-2);
              
                return {
                  semester,
                  academicYear: `${startYear}-${endYear}`,
                  status:
                    semester < student.current_semester
                      ? "Completed"
                      : semester === student.current_semester
                      ? "Active"
                      : "Upcoming",
                
                  feedback: {
                    submitted: false,
                    submittedAt: null,
                    schedule: null,
                  },
                };
              }),
            }});

            await StudentSemFeedbackStatus.insertMany(studentFeedbackStatuses);

            res.status(201).json({
              message: `${createdStudents.length} new students uploaded and user accounts created.`,
              students: createdStudents,
            });
          } else {
            res.status(200).json({
              message:
                "No new students to upload. All students in the CSV already exist.",
            });
          }
        } catch (err) {
          console.error("Database error:", err);
          res
            .status(500)
            .json({ error: "Failed to insert students into database." });
        } finally {
          // Clean up the uploaded file
          fs.unlinkSync(req.file.path);
        }
      });

      parser.on("error", (err) => {
        console.error("CSV parse error:", err);
        fs.unlinkSync(req.file.path);
        res.status(500).json({ error: "Error parsing CSV file." });
      });
    };

    processFile();
  }
);

export default router;
