import mongoose from "mongoose";


const facultySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  designation: { type: String},
  email: { type: String, required: true, unique: true },
  isActive: { type: Boolean, default: true },
  retiredAt: { type: Date, default: null },
});

export default mongoose.model("Faculty", facultySchema);