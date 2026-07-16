import Comment from "../models/comment.model.js";
import Lesson from "../models/lessonModel.js";
import Module from "../models/moduleModel.js";
import Enrollment from "../models/enrollmentModel.js";

export const createComment = async (req, res) => {
    try {
        const lessonId = req.params.id;
        const { comment } = req.body;
        const userId = req.user._id;

        if (!lessonId) {
            return res.status(400).json({ success: false, message: "Lesson Id is required" });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json({ success: false, message: "Comment text is required" });
        }

        if (comment.trim().length > 2000) {
            return res.status(400).json({ success: false, message: "Comment must be 2000 characters or less" });
        }

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({ success: false, message: "Lesson not found" });
        }

        const moduleDoc = await Module.findById(lesson.module).select('courseId');
        if (moduleDoc?.courseId) {
            const enrollment = await Enrollment.findOne({
                student: userId,
                course: moduleDoc.courseId,
                paymentStatus: { $in: ["paid", "free"] }
            });
            if (!enrollment) {
                return res.status(403).json({ success: false, message: "You must be enrolled to comment" });
            }
        }

        const newComment = await Comment.create({
            userId,
            moduleId: lesson.module,
            comment: comment.trim()
        });

        await Lesson.findByIdAndUpdate(
            lessonId,
            { $push: { comments: newComment._id } },
            { new: true }
        );

        const populatedComment = await Comment.findById(newComment._id).populate("userId", "fullName email");

        return res.status(201).json({
            success: true,
            message: "Comment added",
            comment: populatedComment
        });
    } catch (error) {
        console.error("createComment error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
