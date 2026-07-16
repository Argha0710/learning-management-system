import Doubt from "../models/doubtModel.js";
import Enrollment from "../models/enrollmentModel.js";
import User from "../models/userModel.js";
import Course from "../models/courseModel.js";
import { sendEmail } from "../utils/sendEmail.js";
import { doubtReplyTemplate } from "../utils/emailTemplates.js";

export const createDoubt = async (req, res) => {
    try {
        const { courseId, lessonId, timestamp, question } = req.body;

        if (!courseId || !question || !question.trim()) {
            return res.status(400).json({ success: false, message: "courseId and question are required" });
        }

        if (question.trim().length > 2000) {
            return res.status(400).json({ success: false, message: "Question must be 2000 characters or less" });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user._id,
            course: courseId,
            paymentStatus: { $in: ["paid", "free"] }
        });

        if (!enrollment && req.user.role !== "instructor" && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "You must be enrolled to post questions" });
        }

        const doubt = await Doubt.create({
            student: req.user._id,
            course: courseId,
            lesson: lessonId || null,
            timestamp: Math.round(timestamp || 0),
            question: question.trim()
        });

        const populated = await Doubt.findById(doubt._id).populate("student", "fullName email");

        return res.status(201).json({ success: true, doubt: populated });
    } catch (error) {
        console.error("createDoubt error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getDoubtsByLesson = async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;

        const filter = { course: courseId };
        if (lessonId) filter.lesson = lessonId;

        const doubts = await Doubt.find(filter)
            .populate("student", "fullName")
            .populate("replies.user", "fullName role")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, doubts });
    } catch (error) {
        console.error("getDoubtsByLesson error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const replyToDoubt = async (req, res) => {
    try {
        const { id } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: "Reply text is required" });
        }

        if (text.trim().length > 2000) {
            return res.status(400).json({ success: false, message: "Reply must be 2000 characters or less" });
        }

        const doubt = await Doubt.findById(id);
        if (!doubt) {
            return res.status(404).json({ success: false, message: "Doubt not found" });
        }

        doubt.replies.push({
            user: req.user._id,
            name: req.user.role === "instructor" ? `${req.user.fullName} (Instructor)` : req.user.fullName,
            text: text.trim()
        });

        await doubt.save();

        // Send email notification to student when an instructor replies
        if (req.user.role === "instructor" || req.user.role === "admin") {
            try {
                const [studentUser, courseDoc] = await Promise.all([
                    User.findById(doubt.student).select("fullName email"),
                    Course.findById(doubt.course).select("title")
                ]);
                if (studentUser?.email && courseDoc?.title) {
                    sendEmail(
                        studentUser.email,
                        `AetherLMS — Your question in "${courseDoc.title}" has been answered!`,
                        doubtReplyTemplate(studentUser.fullName, courseDoc.title, text.trim())
                    ).catch(err => console.error("Doubt reply email failed:", err));
                }
            } catch (e) { /* non-blocking */ }
        }

        const populated = await Doubt.findById(id)
            .populate("student", "fullName")
            .populate("replies.user", "fullName role");

        return res.status(200).json({ success: true, doubt: populated });
    } catch (error) {
        console.error("replyToDoubt error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const resolveDoubt = async (req, res) => {
    try {
        const { id } = req.params;

        const doubt = await Doubt.findById(id);
        if (!doubt) {
            return res.status(404).json({ success: false, message: "Doubt not found" });
        }

        doubt.isResolved = !doubt.isResolved;
        await doubt.save();

        return res.status(200).json({ success: true, doubt });
    } catch (error) {
        console.error("resolveDoubt error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
