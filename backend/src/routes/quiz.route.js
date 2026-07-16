import express from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { checkQuiz, generateQuiz, getQuiz, chatWithAI } from "../controllers/quizController.js";
import rateLimit from "express-rate-limit";

const quizRoute = express.Router();

const chatLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many AI requests. Please wait a moment.' }
});

quizRoute.get("/checkQuiz/:id", authenticate, checkQuiz);
quizRoute.post("/generateQuiz", authenticate, generateQuiz);
quizRoute.get("/getQuiz/:id", authenticate, getQuiz);
quizRoute.post("/chat", authenticate, chatLimiter, chatWithAI);

export default quizRoute;
