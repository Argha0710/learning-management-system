import mongoose from "mongoose";

const doubtSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },
    lesson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson"
    },
    timestamp: {
        type: Number,
        default: 0
    },
    question: {
        type: String,
        required: true,
        maxlength: 2000
    },
    isResolved: {
        type: Boolean,
        default: false
    },
    replies: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        name: String,
        text: {
            type: String,
            required: true,
            maxlength: 2000
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
}, { timestamps: true });

doubtSchema.index({ course: 1, lesson: 1 });
doubtSchema.index({ student: 1 });

export default mongoose.model("Doubt", doubtSchema);
