import express from "express";
import FeedbackSchedule from "../models/feedbackSchedule.js";
import {
  verifyToken,
  requireRole,
} from "../middleware/auth.js";

const router = express.Router();

/*
POST
/api/feedback-deadline
*/
router.post(
  "/",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const {
        academicYear,
        program,
        semester,
        deadline,
      } = req.body;

      if (
        !academicYear ||
        !program ||
        !semester ||
        !deadline
      ) {
        return res.status(400).json({
          error:
            "Academic Year, Program, Semester and Deadline are required",
        });
      }

      const deadlineDateTime = new Date(deadline);
      deadlineDateTime.setHours(23, 59, 59, 999);

      // If All, then dont allow UG/PG separately
      // ===========================
      // Prevent conflicting schedules
      // ===========================

      if (program === "All") {
        // Cannot create "All" if UG/PG already exist
        const conflicting = await FeedbackSchedule.findOne({
          academicYear,
          semester,
          program: { $in: ["UG", "PG"] },
        });

        if (conflicting) {
          return res.status(400).json({
            error:
              "UG/PG deadline already exists for this Academic Year and Semester. Delete it before creating an 'All' deadline.",
          });
        }
      } else {
        // Cannot create UG/PG if All exists
        const allSchedule = await FeedbackSchedule.findOne({
          academicYear,
          semester,
          program: "All",
        });

        if (allSchedule) {
          return res.status(400).json({
            error:
              "An 'All Programs' deadline already exists for this Academic Year and Semester.",
          });
        }
      }
      
      // If UG/PG set, then dont allow All separately
      const existing =
        await FeedbackSchedule.findOne({
          academicYear,
          program,
          semester,
        });

      if (existing) {
        existing.deadline = deadlineDateTime;

        await existing.save();

        return res.status(200).json({
          message: "Deadline updated successfully",
          schedule: existing,
        });
      }

      const schedule =
        await FeedbackSchedule.create({
          academicYear,
          program,
          semester,
          deadline: deadlineDateTime,
          createdBy: req.user.id,
        });

      res.status(201).json({
        message: "Deadline created successfully",
        schedule,
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        error: err.message,
      });
    }
  }
);

/*
GET
/api/feedback-deadline
*/
router.get(
  "/",
  verifyToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const schedules =
        await FeedbackSchedule.find().sort({
          semester: 1,
          program: 1,
          academicYear: -1,
        });

      res.status(200).json(
        schedules
      );
    } catch (err) {
      res.status(500).json({
        error: err.message,
      });
    }
  }
);

// get only active deadlines
router.get("/active", verifyToken, async (req, res) => {
  try {
    const deadlines = await FeedbackSchedule.find({
      isActive: true,
    }).sort({ deadline: 1 });

    res.json(deadlines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get(
  "/student/:academicYear/:program/:semester",
  verifyToken,
  async (req, res) => {
    try {
      const { academicYear, program, semester } = req.params;

      let semesterType = Number(semester) % 2 === 0 ? "EVEN": "ODD";

      const schedule =
        await FeedbackSchedule.findOne({
          academicYear,
          program: { $in: [program, "All"] },
          semester: semesterType,
          isActive: true,
        });
      
      console.log(schedule);

      if (!schedule) {
        return res.status(404).json({
          message: "No schedule found",
        });
      }

      res.status(200).json(schedule);
    } catch (err) {
      res.status(500).json({
        error: err.message,
      });
    }
  }
);

router.delete("/clear-all", verifyToken, requireRole("admin"), async(req, res) => {
  try{
    const result = await FeedbackSchedule.deleteMany({});

    res.status(200).json({
      message: `${result.deletedCount} deadline(s) deleted successfully`,
    });

  }catch (err){
    res.status(500).json({
      error: err.message,
    });
  }
});

router.delete("/clear-one/:deadlineId", verifyToken, requireRole("admin"), async(req, res) => {
  try{
    const { deadlineId } = req.params;
    const result = await FeedbackSchedule.findByIdAndDelete( deadlineId );

    res.status(200).json({
      message: `1 deadline deleted successfully`,
    });

  }catch (err){
    res.status(500).json({
      error: err.message,
    });
  }
});


export default router;