import express from "express";
import User from "../models/user.js";
import Student from "../models/student.js";
import Faculty from "../models/faculty.js";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';
import transporter from "../utils/mail.js";
import { verifyToken, requirePasswordChange } from "../middleware/auth.js";

const router = express.Router();

function calculateSemester(joinYear) {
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

// Login endpoint
router.post("/login", async (req, res) => {
  try {
    const { id, password, role } = req.body;

    if (!id || !password || !role) {
      return res
        .status(400)
        .json({ error: "Role, Id and password are required" });
    }

    const user = await User.findOne({ id, role });

    if (role==="faculty" && !user.isValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Fetch additional information based on role
    let additionalInfo = {};

    if (role === "student") {
      const studentInfo = await Student.findById(user.studentRef);
      if (studentInfo) {
        // Calculate current semester
        const calculatedSemester = calculateSemester(
          studentInfo.joined_year || Number(studentInfo.name.slice(0, 4))
        );

        // Check if calculated semester differs from stored semester
        if (calculatedSemester !== studentInfo.current_semester) {
          // Update the student's semester and reset feedback status
          await Student.findByIdAndUpdate(user.studentRef, {
            current_semester: calculatedSemester,
            isFeedbackGiven: false,
          });

          // Update the studentInfo object for response
          studentInfo.current_semester = calculatedSemester;
          studentInfo.isFeedbackGiven = false;
        }

        additionalInfo = {
          batch: studentInfo.batch,
          program: studentInfo.program,
          branch: studentInfo.branch,
          current_semester: studentInfo.current_semester,
          joined_year: studentInfo.joined_year,
          isFeedbackGiven: studentInfo.isFeedbackGiven,
          isFirstLogin: studentInfo.isFirstLogin,
        };
      }
    } else if (role === "faculty") {
      const facultyInfo = await Faculty.findById(user.facultyRef);
      if (facultyInfo) {
        additionalInfo = {
          designation: facultyInfo.designation,
        };
      }
    }

    // Return user info without password, including additional role-specific data
    const { password: _, ...userInfo } = user.toObject();
    const responseData = {
      ...userInfo,
      ...additionalInfo,
    };

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // console.log(token);

    res.status(200).json({
      message: "Login Successful!",
      user: responseData,
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get password hint for a user
router.get("/password-hint/:id/:role", async (req, res) => {
  try {
    const { id, role } = req.params;

    if (role === "student") {
      const student = await Student.findOne({ id });
      if (student) {
        if(student.isFirstLogin){
          const firstName = student.name.split(" ")[0].toLowerCase();
          return res.status(200).json({
            hint: `Your password is your first name (e.g., '${firstName}') followed by the last 4 digits of your ID.`,
          });
        }

        // After password change - show custom hint
        res.status(200).json({
          hint: student.passwordHint || "No custom hint available",
        });
      } else {
        res.status(404).json({ error: "Student not found" });
      }
    } else if (role === "faculty") {
      const faculty = await Faculty.findOne({ id });
      if (faculty) {
        // const namePrefix = faculty.name.substring(0, 4).toLowerCase();
        res.status(200).json({
          hint: `Your password is the first 4 letters of your name (e.g., 'john'), your ID, and '123'.`,
        });
      } else {
        res.status(404).json({ error: "Faculty not found" });
      }
    } else if (role === "admin") {
      res.status(200).json({ hint: "Admin password is predefined" });
    } else {
      res.status(400).json({ error: "Invalid role" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/change-password", verifyToken, async (req, res) => {
  try{
    const { id, newPassword, passwordHint } = req.body;
    const user = await User.findOne({ id });
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await Student.updateOne(
      { id },
      {
        $set: {
          passwordHint,
          isFirstLogin: false
        },
      }
    );

    await User.updateOne(
      { id },
      {
        $set: {
          password: hashedPassword
        },
      }
    );

    res.status(200).json({
      message: "Password changed Successfully!",
    });
  }catch (err) {
      res.status(500).json({ error: err.message });
  }
});

// forgot-password
router.post("/forgot-password", async (req, res) => {
  try{
    const { id } = req.body;

    if(!id){
      return res.status(400).json({
        error: "Registered Number is required",
      });
    }

    //Find login account
    const user = await User.findOne({ id });

    if(!user){
      return res.status(404).json({
        error: "User not found",
      });
    }

    let account = null;

    switch (user.role) {
      case "student":
        account = await Student.findById(user.studentRef);
        break;

      case "faculty":
        account = await Faculty.findById(user.facultyRef);
        break;
    
      default:
        return res.status(404).json({
          error: "Invalid role",
        });
    }

    if(!account || !account.email) {
      return res.status(404).json({
        error: "Registered email not found",
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        userId: user._id,
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '10m',
      }
    );

    const resetLink = `${process.env.CLIENT_URL}/reset-password/${token}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: account.email,

      subject: "GFP - Password Reset",
      html: `
        <h2>Reset Password</h2>

        <p>Hello ${account.name}!</p>

        <p>Click the button below to reset your password</p>

        <a href="${resetLink}"
          target="_blank"
          style="
            background:#2563eb;
            color:white;
            padding:12px 20px;
            text-decoration: none;
            border-radius: 5px;
            display: inline-block;
          "
        >
          Reset Password
        </a>

        <p>
          This link expires in <b>10 minutes</b>.
        </p>

        <p>
          If you didn't request this, please ignore this email.
        </p>

      `,

    });

    return res.json({
      message: "Password reset link has been sent to your registered email.",
    });

  }catch(err){
    console.error(err);

    return res.status(500).json({
      error: err.message,
    });
  }
});

//reset-password route
router.post("/reset-password/:token", async (req, res) => {
  try{
    const { token } = req.params;
    const { id, newPassword, passwordHint } = req.body;

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const user = await User.findById(decoded.userId);

    if(!user){
      return res.status(404).json({
        error: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    if(user.role === "student"){
      await Student.updateOne(
        { _id: user.studentRef },
        {
          $set: {
            passwordHint,
          },
        }
      );
    }

    if(user.role === "faculty"){
      await Faculty.updateOne(
        { _id: user.facultyRef },
        {
          $set: {
            passwordHint,
          },
        }
      );
    }

    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          password: hashedPassword
        },
      }
    );

    res.status(200).json({
      message: "Password Reset Successful!",
    });
  }catch (err) {
      if(err.name === "TokenExpiredError"){
        return res.status(400).json({
          error: "Reset link has expired, Retry.",
        });
      }
      return res.status(400).json({
        error: "Invalid reset link",
      });
  }
});

export default router;
