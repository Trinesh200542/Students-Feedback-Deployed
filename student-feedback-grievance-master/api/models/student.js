import mongoose from "mongoose";

const studentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, unique: true },
  current_semester: { type: Number },
  batch: { type: String, required: true },
  joined_year: { type: Number },
  isFeedbackGiven: { type: Boolean, default: false },
  isFirstLogin: { type: Boolean, default: true },
  passwordHint: {type: String, default: null},
  branch: {type: String, default: null},
  program: {type: String, default: null},
});

export default mongoose.model("Student", studentSchema);
