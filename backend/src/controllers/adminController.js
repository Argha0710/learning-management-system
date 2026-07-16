import User from "../models/userModel.js";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import mongoose from "mongoose";
import { sendEmail } from "../utils/sendEmail.js";
import { courseModerationTemplate, enrollmentConfirmationTemplate } from "../utils/emailTemplates.js";

export const getSystemHealth = async (req, res) => {
    try {
        const dbState = mongoose.connection.readyState;
        const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
        const uptime = process.uptime();
        const memUsage = process.memoryUsage();

        const totalUsers = await User.countDocuments();
        const totalCourses = await Course.countDocuments();
        const totalEnrollments = await Enrollment.countDocuments();

        return res.status(200).json({
            success: true,
            health: {
                status: dbState === 1 ? 'healthy' : 'degraded',
                timestamp: new Date().toISOString(),
                uptime: `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${Math.floor(uptime % 60)}s`,
                memory: {
                    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
                    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
                    rss: `${Math.round(memUsage.rss / 1024 / 1024)}MB`
                },
                database: {
                    status: dbStates[dbState] || 'unknown',
                    collections: { users: totalUsers, courses: totalCourses, enrollments: totalEnrollments }
                },
                node: process.version,
                env: process.env.NODE_ENV || 'development'
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, health: { status: 'unhealthy', error: error.message } });
    }
};

export const getRecentLogs = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const recentEnrollments = await Enrollment.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate('student', 'fullName email')
            .populate('course', 'title')
            .lean();

        const logs = recentEnrollments.map(e => ({
            timestamp: e.createdAt,
            type: 'enrollment',
            message: `${e.student?.fullName || 'Unknown'} enrolled in "${e.course?.title || 'Unknown'}" (${e.paymentStatus})`
        }));

        return res.status(200).json({ success: true, logs });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Failed to fetch logs" });
    }
};

export const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalCourses = await Course.countDocuments();
        const totalInstructors = await User.countDocuments({ role: "instructor" });

        const revenueData = await Enrollment.aggregate([
            { $match: { paymentStatus: { $in: ["paid", "free"] } } },
            {
                $group: {
                    _id: null,
                    totalEnrollments: { $sum: 1 },
                    totalRevenue: { $sum: "$amountPaid" }
                }
            }
        ]);

        const { totalEnrollments = 0, totalRevenue = 0 } = revenueData[0] || {};

        const monthlyRevenue = await Enrollment.aggregate([
            { $match: { paymentStatus: "paid" } },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                    revenue: { $sum: "$amountPaid" },
                    enrollments: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const revenueTimeline = monthlyRevenue.map(m => ({
            month: monthNames[m._id.month - 1] + ' ' + m._id.year,
            gross: m.revenue,
            platformFee: Math.round(m.revenue * 0.3),
            splitTeacher: Math.round(m.revenue * 0.7),
            enrollments: m.enrollments
        }));

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalCourses,
                totalInstructors,
                totalStudents: totalUsers - totalInstructors - 1,
                totalEnrollments,
                totalRevenue,
                platformFee: Math.round(totalRevenue * 0.3),
                instructorSplits: Math.round(totalRevenue * 0.7),
                revenueTimeline
            }
        });
    } catch (error) {
        console.error("getAdminStats error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const search = req.query.search?.trim();

        const query = {};
        if (search) {
            const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { fullName: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } }
            ];
        }

        const totalUsers = await User.countDocuments(query);
        const users = await User.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        return res.status(200).json({
            success: true,
            users,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(totalUsers / limit),
                totalUsers
            }
        });
    } catch (error) {
        console.error("getAllUsers error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const banUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { banned } = req.body;

        if (typeof banned !== "boolean") {
            return res.status(400).json({ success: false, message: "banned field must be a boolean" });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: { isBanned: banned } },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: `User ${banned ? "banned" : "unbanned"} successfully`,
            user
        });
    } catch (error) {
        console.error("banUser error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const approveInstructor = async (req, res) => {
    try {
        const { userId } = req.params;
        const { approved } = req.body;

        const newRole = approved ? "instructor" : "student";
        const user = await User.findByIdAndUpdate(
            userId,
            { $set: { role: newRole } },
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: `User role updated to ${newRole}`,
            user
        });
    } catch (error) {
        console.error("approveInstructor error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const getAllCourses = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const totalCourses = await Course.countDocuments();
        const courses = await Course.find()
            .populate("instructor", "fullName email")
            .sort({ createdAt: -1 })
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
        console.error("getAllCourses error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

export const approveCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { isPublished, rejectionReason } = req.body;

        const update = { isPublished: !!isPublished };
        const course = await Course.findByIdAndUpdate(courseId, update, { new: true })
            .populate("instructor", "fullName email");

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        // Send moderation email to instructor
        if (course.instructor?.email) {
            const status = isPublished ? 'approved' : 'rejected';
            sendEmail(course.instructor.email,
                isPublished ? "AetherLMS — Course Approved!" : "AetherLMS — Course Needs Changes",
                courseModerationTemplate(course.title, status, rejectionReason || "")
            ).catch(err => console.error("Course moderation email failed:", err));
        }

        return res.status(200).json({
            success: true,
            message: isPublished ? "Course approved and published" : "Course unpublished",
            course
        });
    } catch (error) {
        console.error("approveCourse error:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};
