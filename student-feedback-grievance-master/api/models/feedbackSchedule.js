import mongoose from "mongoose";

const feedbackScheduleSchema = new mongoose.Schema({
    academicYear: {
        type: String,
        required: true,
    },
    
    program: {
        type: String,
        required: true,
    },

    semester: {
        type: String,
        required: true,
    },
    deadline: { type: Date, required: true, default: null },
    isActive: {
        type: Boolean,
        default: true,
    },

    createdBy: {
        type: String,
    },

    reportsGenerated: {
        type: Boolean,
        default: false,
    },

    reportsMailed: {
        type: Boolean,
        default: false,
    },
    }, {
        timestamps: true,
});

export default mongoose.model("FeedbackSchedule", feedbackScheduleSchema);