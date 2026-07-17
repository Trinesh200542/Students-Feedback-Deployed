import Student from "../models/student.js";
import StudentSemFeedbackStatus from "../models/studentSemFeedbackRecord.js";
import { calculateSemester } from "./calculateSemester.js";

export async function updateStudentSemester(student) {
  const calculatedSemester = calculateSemester(student.joined_year);

  if (calculatedSemester === student.current_semester) {
    return false;
  }

  // Update student document on condition
  if(student.program === "UG"){
    if(calculatedSemester <= 8){
        student.current_semester = calculatedSemester;
        student.isFeedbackGiven = false;
    }
    else{
      return false;
    }
  }else{
    if(calculatedSemester <= 4){
        student.current_semester = calculatedSemester;
        student.isFeedbackGiven = false;
    }
    else{
      return false;
    }
  }
  // student.current_semester = calculatedSemester;
  // student.isFeedbackGiven = false;
  await student.save();

  // Update semester status document
  const statusDoc = await StudentSemFeedbackStatus.findOne({
    studentRef: student._id,
  });

  if (statusDoc) {
    statusDoc.studentSemFeedback.forEach((sem) => {
      if (sem.semester < calculatedSemester) {
        sem.status = "Completed";
      } else if (sem.semester === calculatedSemester) {
        sem.status = "Active";
      } else {
        sem.status = "Upcoming";
      }
    });

    await statusDoc.save();
  }

  return true;
}