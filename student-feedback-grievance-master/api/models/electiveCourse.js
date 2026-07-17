import mongoose from "mongoose";

const electiveCourseSchema = new mongoose.Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  semester: { type: Number, required: true },
  program: { type: String, required: true },
  branch: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  retiredAt: { type: Date, default: null },

},{
  timestamps: true,
});

electiveCourseSchema.index(
  {
    code: 1,
    program: 1,
    branch: 1,
    semester: 1,
  },
  { unique: true }
);

const ElectiveCourse = mongoose.model("ElectiveCourse", electiveCourseSchema);
export default ElectiveCourse;
