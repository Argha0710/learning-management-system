import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { generatePracticeSet, submitPracticeSet, getMyPracticeSets } from "../controllers/practiceSetController.js";
import rateLimit from "express-rate-limit";

const practiceSetRoute = express.Router();

const practiceLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many practice set generations. Please try again later." }
});

practiceSetRoute.post("/generate", authenticate, practiceLimiter, generatePracticeSet);
practiceSetRoute.post("/:id/submit", authenticate, submitPracticeSet);
practiceSetRoute.get("/my", authenticate, getMyPracticeSets);

export default practiceSetRoute;
