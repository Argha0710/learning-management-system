import express from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createComment } from '../controllers/commentController.js';
import rateLimit from 'express-rate-limit';

const commentRoute = express.Router();

const commentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many comments. Please try again later.' }
});

commentRoute.post('/createComment/:id', authenticate, commentLimiter, createComment);

export default commentRoute;
