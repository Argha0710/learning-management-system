import mongoose from "mongoose";

const practiceSetSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course"
    },
    courseTitle: {
        type: String,
        default: "Custom Practice"
    },
    type: {
        type: String,
        enum: ["MCQ", "Theory", "Coding"],
        required: true
    },
    difficulty: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced"],
        default: "Intermediate"
    },
    questions: [{
        questionText: { type: String, required: true },
        options: [String],
        correctOptionIndex: Number,
        correctAnswer: String,
        explanation: String,
        studentResponse: String,
        isCorrect: Boolean,
        aiGrade: Number,
        aiFeedback: String,
        idealKeywords: [String]
    }],
    isCompleted: {
        type: Boolean,
        default: false
    },
    overallScore: {
        type: Number,
        default: null
    }
}, { timestamps: true });

practiceSetSchema.index({ student: 1, createdAt: -1 });

export default mongoose.model("PracticeSet", practiceSetSchema);
