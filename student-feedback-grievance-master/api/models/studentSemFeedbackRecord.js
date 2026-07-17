import mongoose from "mongoose";

const semesterRecordSchema = new mongoose.Schema({
  semester: { type: Number, min: 1, max: 8, required: true },
  academicYear: { type: String, required: true },
  status: { type: String, enum: ["Completed", "Active", "Upcoming"], default: "Upcoming" },
  feedback: { 
    submitted: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    schedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeedbackSchedule",
      default: null,
    },
  },
}, { _id: false });

const studentSemFeedbackRecordSchema = new mongoose.Schema({
  studentRef: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, unique: true },
  studentSemFeedback: { 
    type: [semesterRecordSchema],
    validate: {
      validator: arr =>  arr.length <= 8,
      message: "A student can have atmost 8 semester records",
    },
     default: [],
    },
}, {
  timestamps: true,
});

export default mongoose.model("studentsemwisefeedback", studentSemFeedbackRecordSchema);
