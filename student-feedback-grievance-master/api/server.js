import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import studentRoutes from "./routes/student.js";
import facultyRoutes from "./routes/faculty.js";
import courseRoutes from "./routes/course.js";
import courseFacultyAssignmentRoutes from "./routes/courseFacultyAssignment.js";
import authRoutes from "./routes/auth.js";
import feedbackRoutes from "./routes/feedback.js";
import feedbackDeadlineRoutes from "./routes/feedbackDeadline.js";
import studentSemFeedbackStatusRoutes from "./routes/studentSemFeedbackStatus.js";
import grievanceRoutes from "./routes/grievance.js";
import notificationRoutes from "./routes/notification.js";
import electiveCourseRoutes from "./routes/electiveCourse.js";
import electiveStudentAssignmentRoutes from './routes/electiveStudentAssignment.js';
import electiveCourseFacultyAssignmentRoutes from './routes/electiveCourseFacultyAssignment.js';
import cors from "cors";
import User from './models/user.js';
import bcrypt from 'bcrypt';

import { verifyToken, requirePasswordChange } from "./middleware/auth.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

const createAdminUser = async () => {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = new User({
        id: 'admin',
        name: 'Administrator',
        role: 'admin',
        password: hashedPassword,
      });
      await adminUser.save();
      console.log('Admin user created successfully.');
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
};

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    createAdminUser();
  })
  .catch((err) => {
    console.log("Error connecting to MongoDB", err);
  });

// app.use("/api/students",verifyToken, requirePasswordChange, studentRoutes);
app.use("/feedback_bd/students", studentRoutes);
app.use("/feedback_bd/faculties", facultyRoutes);
app.use("/feedback_bd/courses", courseRoutes);
app.use("/feedback_bd/assignments", courseFacultyAssignmentRoutes);
app.use("/feedback_bd/auth", authRoutes);
app.use("/feedback_bd/feedback", feedbackRoutes);
app.use("/feedback_bd/feedback-deadline", feedbackDeadlineRoutes);
app.use("/feedback_bd/student-sem-feedback", studentSemFeedbackStatusRoutes);
app.use("/feedback_bd/grievances", grievanceRoutes);
app.use("/feedback_bd/notifications", notificationRoutes);
app.use("/feedback_bd/electives", electiveCourseRoutes);
app.use('/feedback_bd/elective-student-assignments', electiveStudentAssignmentRoutes);
app.use('/feedback_bd/electiveCourseFacultyAssignment', electiveCourseFacultyAssignmentRoutes);

app.get("/", (req, res) => {
  res.send("Hello World");
});

const PORT = process.env.PORT || 5010;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
