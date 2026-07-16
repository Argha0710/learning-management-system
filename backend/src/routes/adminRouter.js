import express from "express";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import {
    getAdminStats,
    getAllUsers,
    banUser,
    approveInstructor,
    getAllCourses,
    approveCourse,
    getSystemHealth,
    getRecentLogs
} from "../controllers/adminController.js";

const adminRoute = express.Router();

// All admin routes require authentication + admin role
adminRoute.use(authenticate, authorize("admin"));

adminRoute.get("/stats", getAdminStats);
adminRoute.get("/health", getSystemHealth);
adminRoute.get("/logs", getRecentLogs);
adminRoute.get("/users", getAllUsers);
adminRoute.patch("/users/:userId/ban", banUser);
adminRoute.patch("/users/:userId/approve-instructor", approveInstructor);
adminRoute.get("/courses", getAllCourses);
adminRoute.patch("/courses/:courseId/approve", approveCourse);

export default adminRoute;
