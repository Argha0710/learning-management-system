import cloudinary from "../config/cloudinary.js";
import Course from "../models/courseModel.js";
import User from "../models/userModel.js";
import Module from '../models/moduleModel.js';
import Enrollment from '../models/enrollmentModel.js';
import Lesson from '../models/lessonModel.js';
import { sendEmail } from "../utils/sendEmail.js";
import { courseCompletionTemplate } from "../utils/emailTemplates.js";


export const getCourses = async (req, res) => {
    try {
        const { search, category, difficulty } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        // Build search filters dynamically
        const mongoQuery = {
            isPublished: true // Only return published courses to public/students
        };

        if (category) {
            mongoQuery.category = category;
        }

        if (difficulty) {
            mongoQuery.difficulty = difficulty;
        }

        if (search?.trim()) {
            const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            mongoQuery.$or = [
                { title: { $regex: safeSearch, $options: "i" } },
                { description: { $regex: safeSearch, $options: "i" } }
            ];
        }

        // Fetch counts for total pagination items
        const totalCourses = await Course.countDocuments(mongoQuery);

        const courses = await Course.find(mongoQuery)
            .populate("instructor", "fullName profilePhoto")
            .skip(skip)
            .limit(limit)
            .lean();

        return res.status(200).json({
            success: true,
            courses,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(totalCourses / limit),
                totalCourses
            }
        });

    } catch (error) {
        console.error("getCourses error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getEnrolledCourses = async (req, res) => {
    try {
        const userId = req.user._id;

        // B4 FIX: Enrollment is now properly imported above
        const enrollments = await Enrollment.find({
            student: userId,
            paymentStatus: { $in: ["paid", "free"] }
        }).populate({
            path: "course",
            populate: { path: "modules", populate: { path: "lessons" } }
        });

        if (!enrollments || enrollments.length === 0) {
            return res.status(200).json({
                success: true,
                enrollments: []
            });
        }

        return res.status(200).json({
            success: true,
            enrollments
        });

    } catch (error) {
        console.error("getEnrolledCourses:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getModuleDetails = async (req, res) => {
    try {
        const { id: moduleId } = req.params;

        const module = await Module.findById(moduleId)
            .populate("lessons");

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found"
            });
        }

        if (module.courseId) {
            const course = await Course.findById(module.courseId).select('amount instructor');
            if (course && course.amount > 0 && course.instructor?.toString() !== req.user._id.toString()) {
                const enrollment = await Enrollment.findOne({
                    student: req.user._id,
                    course: module.courseId,
                    paymentStatus: { $in: ["paid", "free"] }
                });
                if (!enrollment) {
                    return res.status(403).json({
                        success: false,
                        message: "You are not enrolled in this course"
                    });
                }
            }
        }

        return res.status(200).json({
            success: true,
            module
        });

    } catch (error) {
        console.error("getModuleDetails:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            isPublished: true
        })
            .populate("instructor", "fullName profilePhoto")
            .populate("modules");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("getCourseDetails:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getEnrolledCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user._id;

        // B4 FIX: Enrollment is now properly imported
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
            paymentStatus: { $in: ["paid", "free"] }
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in this course"
            });
        }

        const course = await Course.findById(courseId)
            .populate("modules");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        return res.status(200).json({
            success: true,
            course
        });

    } catch (error) {
        console.error("getEnrolledCourseDetails:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getModuleLessons = async (req, res) => {
    try {
        const { moduleId } = req.params;

        const module = await Module.findById(moduleId)
            .populate({
                path: "lessons",
                options: { sort: { order: 1 } }
            });

        if (!module) {
            return res.status(404).json({
                success: false,
                message: "Module not found"
            });
        }

        return res.status(200).json({
            success: true,
            module
        });

    } catch (error) {
        console.error("getModuleLessons:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getLessonDetails = async (req, res) => {
    try {
        const { lessonId } = req.params;

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found"
            });
        }

        const module = await Module.findById(lesson.module).select('courseId');
        if (module?.courseId) {
            const course = await Course.findById(module.courseId).select('amount instructor');
            if (course && course.amount > 0 && course.instructor?.toString() !== req.user._id.toString()) {
                const enrollment = await Enrollment.findOne({
                    student: req.user._id,
                    course: module.courseId,
                    paymentStatus: { $in: ["paid", "free"] }
                });
                if (!enrollment) {
                    return res.status(403).json({
                        success: false,
                        message: "You are not enrolled in this course"
                    });
                }
            }
        }

        return res.status(200).json({
            success: true,
            lesson
        });

    } catch (error) {
        console.error("getLessonDetails:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getComment = async (req, res) => {
    try {
        const moduleId = req.params.id;

        if (!moduleId) {
            return res.status(400).json({
                success: false,
                message: "Please provide module Id"
            });
        }

        // B4 FIX: was `Modules` (undefined) — now uses correctly imported `Module`
        const moduleDoc = await Module.findById(moduleId).populate({
            path: 'comments',
            populate: {
                path: 'userId',
                select: 'fullName email'
            },
            options: { sort: { createdAt: -1 } }
        });

        if (!moduleDoc) {
            return res.status(404).json({
                success: false,
                message: "Module not found"
            });
        }

        return res.status(200).json({
            success: true,
            comments: moduleDoc.comments
        });

    } catch (error) {
        console.error("getComment:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const toggleLessonProgress = async (req, res) => {
    try {
        const { courseId, lessonId } = req.params;
        const userId = req.user._id;

        const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "You are not enrolled in this course."
            });
        }

        const completedIndex = enrollment.completedLessons.indexOf(lessonId);
        if (completedIndex > -1) {
            enrollment.completedLessons.splice(completedIndex, 1);
        } else {
            enrollment.completedLessons.push(lessonId);
            enrollment.lastLesson = lessonId;
        }

        // Calculate progress percentage
        const courseModules = await Module.find({ courseId }).lean();
        const totalLessons = courseModules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

        const completedCount = enrollment.completedLessons.length;
        const progressPercentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

        enrollment.progress = progressPercentage;
        enrollment.completed = progressPercentage === 100;

        await enrollment.save();

        // Send course completion email
        if (progressPercentage === 100) {
            try {
                const [student, course] = await Promise.all([
                    User.findById(userId).select('fullName email'),
                    Course.findById(courseId).select('title')
                ]);
                if (student && course) {
                    sendEmail(student.email,
                        `AetherLMS — Congratulations! You've completed "${course.title}"`,
                        courseCompletionTemplate(student.fullName, course.title, enrollment.certificateUrl || '#')
                    ).catch(err => console.error("Course completion email failed:", err));
                }
            } catch (e) { /* non-blocking */ }
        }

        return res.status(200).json({
            success: true,
            progress: progressPercentage,
            completedLessons: enrollment.completedLessons,
            completed: enrollment.completed
        });

    } catch (error) {
        console.error("toggleLessonProgress error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const saveCertificate = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { certificateUrl } = req.body;
        const userId = req.user._id;

        if (!certificateUrl) {
            return res.status(400).json({
                success: false,
                message: "certificateUrl is required."
            });
        }

        const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Enrollment not found."
            });
        }

        enrollment.certificateUrl = certificateUrl;
        await enrollment.save();

        return res.status(200).json({
            success: true,
            message: "Certificate saved successfully.",
            certificateUrl: enrollment.certificateUrl
        });

    } catch (error) {
        console.error("saveCertificate error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};