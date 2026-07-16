import mongoose from "mongoose";

// B7 FIX: Field names now match what courseController.js and instructorController.js query
// - userId → student (matches: Enrollment.find({ student: userId }))
// - courseId → course  (matches: Enrollment.findOne({ course: courseId }))
// - stripeSessionId: removed `required:true` so enrollment can be created without Stripe
// - Added: amountPaid (needed for $sum: "$amountPaid" in instructor analytics)
// - Added: paymentStatus (needed for .find({ paymentStatus: "paid" }) queries)
// - Added: completedLessons[] array for progress tracking

const enrollmentSchema = new mongoose.Schema({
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

    stripeSessionId: {
        type: String,
        default: null  // FIX: was required:true — blocked all enrollment creation
    },

    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "refunded", "free"],
        default: "pending"
    },

    amountPaid: {
        type: Number,
        default: 0  // FIX: added — needed for revenue aggregation ($sum: "$amountPaid")
    },

    enrolledAt: {
        type: Date,
        default: Date.now
    },

    progress: {
        type: Number,
        default: 0
    },

    completedLessons: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson"
    }],

    completed: {
        type: Boolean,
        default: false
    },

    certificateUrl: {
        type: String,
        default: null
    },

    lastLesson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson"
    }
}, { timestamps: true });

// Prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model("Enrollment", enrollmentSchema);