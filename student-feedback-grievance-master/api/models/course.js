import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  semester: { type: Number, required: true, min: 1, max: 8 },
  branch: { type: String, required: true },
  program: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  retiredAt: { type: Date, default: null },
},
{
  timestamps: true,
});

courseSchema.index(
  {
    code: 1,
    program: 1,
    branch: 1,
    semester: 1,
  },
  { unique: true }
);

export default mongoose.model("Course", courseSchema);