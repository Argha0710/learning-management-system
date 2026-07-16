import express from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import { createCourse, createModule, createLesson } from "../controllers/Instructor/courseMaker.js";
import { getInstructorCourses, getInstructorCourseDetails, getInstructorDashboard } from "../controllers/Instructor/instructorController.js";
import {updateCourse, updateModule, deleteCourse, deleteModule, deleteLesson} from "../controllers/Instructor/courseEditor.js"
import thumbnailUpload from '../middleware/thumbnailUpload.js'
import lessonUpload from "../middleware/lessonUpload.js";
import {
    courseValidationRules,
    moduleValidationRules,
    lessonValidationRules,
    validateRequest
} from "../middleware/validationMiddleware.js";


const instructorRoute = express.Router()


// Routes for creating the Course, Module, Lesson
instructorRoute.post('/createCourse', authenticate, authorize("instructor"), thumbnailUpload.single("thumbnail"), courseValidationRules, validateRequest, createCourse)
instructorRoute.post('/courses/:courseId/createModule', authenticate, authorize("instructor"), moduleValidationRules, validateRequest, createModule)
instructorRoute.post('/modules/:moduleId/createLesson', authenticate, authorize("instructor"), lessonUpload.fields([{ name: "video", maxCount: 1 },{ name: "pdf", maxCount: 1 }]), lessonValidationRules, validateRequest, createLesson)

// Routes for fetching the course details and dashboard info
instructorRoute.get("/my-courses", authenticate, authorize("instructor"), getInstructorCourses);
instructorRoute.get("/my-courses/:courseId", authenticate, authorize("instructor"), getInstructorCourseDetails);
instructorRoute.get("/dashboard", authenticate, authorize("instructor"), getInstructorDashboard);

// Routes for updating the Course, Module
instructorRoute.put("/courses/:courseId", authenticate, authorize("instructor"), thumbnailUpload.single("thumbnail"), courseValidationRules, validateRequest, updateCourse);
instructorRoute.put("/modules/:moduleId", authenticate, authorize("instructor"), moduleValidationRules, validateRequest, updateModule);

// Routes for deleting the Course, Module, Lesson
instructorRoute.delete("/courses/:courseId", authenticate, authorize("instructor"), deleteCourse);
instructorRoute.delete("/modules/:moduleId", authenticate, authorize("instructor"), deleteModule);
instructorRoute.delete("/lessons/:lessonId", authenticate, authorize("instructor"), deleteLesson);

// Toggle course published status
instructorRoute.patch("/courses/:courseId/toggle-publish", authenticate, authorize("instructor"), async (req, res) => {
    try {
        const { courseId } = req.params;
        const Course = (await import("../../models/courseModel.js")).default;
        const course = await Course.findOne({ _id: courseId, instructor: req.user.id });
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }
        course.isPublished = !course.isPublished;
        await course.save();
        return res.status(200).json({
            success: true,
            message: `Course ${course.isPublished ? "published" : "unpublished"}`,
            isPublished: course.isPublished
        });
    } catch (error) {
        console.error("togglePublish error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
});

// Reorder lessons within a module
instructorRoute.put("/modules/:moduleId/reorder-lessons", authenticate, authorize("instructor"), async (req, res) => {
    try {
        const { moduleId } = req.params;
        const { lessonIds } = req.body;
        const Module = (await import("../../models/moduleModel.js")).default;
        const Lesson = (await import("../../models/lessonModel.js")).default;

        if (!Array.isArray(lessonIds) || lessonIds.length === 0) {
            return res.status(400).json({ success: false, message: "lessonIds array is required" });
        }

        const module = await Module.findById(moduleId);
        if (!module) {
            return res.status(404).json({ success: false, message: "Module not found" });
        }

        for (let i = 0; i < lessonIds.length; i++) {
            await Lesson.findByIdAndUpdate(lessonIds[i], { order: i + 1 });
        }

        module.lessons = lessonIds;
        await module.save();

        return res.status(200).json({ success: true, message: "Lessons reordered successfully" });
    } catch (error) {
        console.error("reorderLessons error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
});

export default instructorRoute
