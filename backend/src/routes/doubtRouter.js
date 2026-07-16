import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { createDoubt, getDoubtsByLesson, replyToDoubt, resolveDoubt } from "../controllers/doubtController.js";
import rateLimit from "express-rate-limit";

const doubtRoute = express.Router();

const doubtLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." }
});

doubtRoute.post("/", authenticate, doubtLimiter, createDoubt);
doubtRoute.get("/:courseId", authenticate, getDoubtsByLesson);
doubtRoute.get("/:courseId/:lessonId", authenticate, getDoubtsByLesson);
doubtRoute.post("/:id/reply", authenticate, doubtLimiter, replyToDoubt);
doubtRoute.patch("/:id/resolve", authenticate, resolveDoubt);

export default doubtRoute;
