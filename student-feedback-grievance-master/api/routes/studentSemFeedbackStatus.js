import express from "express";
import StudentSemFeedbackStatus from "../models/studentSemFeedbackRecord.js";
import FeedbackSchedule from "../models/feedbackSchedule.js";
import CourseFacultyAssignment from "../models/courseFacultyAssignment.js";
import ElectiveCourseFacultyAssignment from "../models/electiveCourseFacultyAssignment.js";
import Feedback from "../models/feedback.js";
import Student from "../models/student.js";
import { requireRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

// Get semester-wise feedback status of a student
router.get("/student/:studentId", verifyToken, async (req, res) => {
  try {
    const status = await StudentSemFeedbackStatus.findOne({
      studentRef: req.params.studentId,
    }).populate("studentSemFeedback.feedback.schedule");

    if (!status) {
      return res.status(404).json({
        error: "Student feedback status not found",
      });
    }

    res.status(200).json(status);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get list of students filtered by year and semester of feedback submission
router.get("/academicYear/:academicYear/semester/:semester", verifyToken, requireRole("admin"), async (req, res) => {
  try {
    const academicYear = String(req.params.academicYear);
    const semester = Number(req.params.semester);

    const records = await StudentSemFeedbackStatus.find({
        studentSemFeedback: {
          $elemMatch: {
            academicYear,
            semester: semester,
          },
        },
      }).populate("studentRef");

    const result = records.map((record) => {
        const semData = record.studentSemFeedback.find(
          (s) =>
            s.academicYear === academicYear &&
            s.semester === semester
        );

        if(!semData || !record.studentRef){
          return null;
        }

        return {
          studentId: record.studentRef.id,
          name: record.studentRef.name,
          branch: record.studentRef.branch,
          program: record.studentRef.program,
          batch: record.studentRef.batch,
          joined_year: record.studentRef.joined_year,
          semester: semData.semester,
          academicYear: semData.academicYear,
          status: semData.status,
          feedback: semData.feedback,
        };
      })
      .filter(Boolean);

    res.status(200).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.get(
  "/student/:studentId/pending-feedbacks",
  verifyToken,
  async (req, res) => {
    try {
      const student = await Student.findById(req.params.studentId);

      if (!student) {
        return res.status(404).json({
          error: "Student not found",
        });
      }

      const record = await StudentSemFeedbackStatus.findOne({
        studentRef: student._id,
      });

      if (!record) {
        return res.json([]);
      }

      const today = new Date();

      const pending = [];

      for (const sem of record.studentSemFeedback) {

        // already submitted
        if (sem.feedback?.submitted) continue;

        // Student has already studied this semester
        if (sem.status !== "Completed") continue;

        const semesterType =
          sem.semester % 2 === 0 ? "EVEN" : "ODD";

        // deadline exists?
        const schedule = await FeedbackSchedule.findOne({
          academicYear: sem.academicYear,
          semester: semesterType,
          isActive: true,
          $or: [
            { program: student.program },
            { program: "All" }
          ]
        });

        if (!schedule) continue;

        if (schedule.deadline < today) continue;

        const assignments =
          await CourseFacultyAssignment.find({
            academicYear: sem.academicYear,
            semester: sem.semester,
            program: student.program,
            branch: student.branch,
            batch: student.batch,
          })
          .populate("course")
          .populate("faculty");

          if(assignments.length===0) continue;

        pending.push({
          academicYear: sem.academicYear,
          semester: sem.semester,
          deadline: schedule.deadline,
          assignments,
        });
      }

      return res.json(pending);

    } catch (err) {
      res.status(500).json({
        error: err.message,
      });
    }
  }
);

// Get pending semester feedbacks (for Pending Feedback dropdown)
router.get(
"/student/:studentId/pending-sem-courses",
verifyToken,
async (req,res)=>{

try{

    const {studentId}=req.params;

    const student=await Student.findById(studentId);

    if(!student){
        return res.status(404).json({
            error:"Student not found"
        });
    }

    const record=await StudentSemFeedbackStatus.findOne({
        studentRef:studentId
    });

    if(!record){
        return res.json([]);
    }

    const today=new Date();

    const pending=[];

    for(const sem of record.studentSemFeedback){

        // only past semesters
        if(sem.status!=="Completed")
            continue;

        // already completed
        if(sem.feedback?.submitted)
            continue;

        //----------------------------------
        // find schedule
        //----------------------------------

        const semesterType=
            sem.semester%2===1
                ?"ODD"
                :"EVEN";

        const schedule=await FeedbackSchedule.findOne({

            academicYear:sem.academicYear,

            semester:semesterType,

            $or:[
                {program:student.program},
                {program:"All"}
            ],

            isActive:true

        });

        if(!schedule)
            continue;

        if(schedule.deadline<today)
            continue;

        //----------------------------------
        // check assignments
        //----------------------------------

        const regularAssignments=
            await CourseFacultyAssignment.find({

                academicYear:sem.academicYear,

                semester:sem.semester,

                program:student.program,

                branch:student.branch,

                batch:student.batch

            });

        const electiveAssignments=
            await ElectiveCourseFacultyAssignment.find({

                academicYear:sem.academicYear

            });

        if(
            regularAssignments.length===0 &&
            electiveAssignments.length===0
        ){
            continue;
        }

        //----------------------------------
        // check feedback collection
        //----------------------------------

        const totalCourses=
            regularAssignments.length+
            electiveAssignments.length;

        const submittedCount=
            await Feedback.countDocuments({

                student:studentId,

                academicYear:sem.academicYear,

                semester:sem.semester

            });

        if(submittedCount>=totalCourses){

            continue;

        }

        pending.push({

            academicYear:sem.academicYear,

            semester:sem.semester,

            deadline:schedule.deadline,

            remaining:totalCourses-submittedCount

        });

    }

    return res.json(pending);

}
catch(err){

    console.error(err);

    res.status(500).json({
        error:err.message
    });

}
});

router.put(
  "/complete",
  verifyToken,
  async (req, res) => {

    try {

      const {
        studentId,
        academicYear,
        semester,
      } = req.body;

      const result = await StudentSemFeedbackStatus.updateOne(
        {
          studentRef: studentId,
          studentSemFeedback: {
            $elemMatch: {
              academicYear,
              semester,
            },
          },
        },
        {
          $set: {
            "studentSemFeedback.$.feedback.submitted": true,
            "studentSemFeedback.$.feedback.submittedAt": new Date(),
          },
        }
      );

      if (!result.modifiedCount) {
        return res.status(404).json({
          error: "Semester record not found",
        });
      }

      res.json({
        message: "Semester feedback marked as completed.",
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: err.message,
      });

    }

  }
);

export default router;