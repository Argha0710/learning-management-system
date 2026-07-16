import express from 'express';
const app = express();
import "dotenv/config";
import main from "./config/database.js";
import logger from "./config/logger.js";
import { createIndexes } from "./config/indexes.js";
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import userRouter from './routes/userRouter.js';
import courseRouter from './routes/courseRouter.js';
import instructorRouter from './routes/instructorRouter.js';
import adminRouter from './routes/adminRouter.js';
import commentRouter from './routes/commentRouter.js';
import paymentRouter from './routes/payment.route.js';
import analyticRouter from './routes/analytic.route.js';
import quizRouter from './routes/quiz.route.js';
import doubtRouter from './routes/doubtRouter.js';
import practiceSetRouter from './routes/practiceSetRouter.js';
import certificateRouter from './routes/certificateRouter.js';
import articleRouter from './routes/articleRouter.js';

app.use(helmet());

// Express-5-safe NoSQL injection sanitizer (replaces express-mongo-sanitize which crashes on req.query)
function sanitizeObj(obj) {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        for (const key of Object.keys(obj)) {
            if (key.startsWith('$') || key.includes('.')) {
                delete obj[key];
            } else if (typeof obj[key] === 'object') {
                sanitizeObj(obj[key]);
            }
        }
    }
}
app.use((req, res, next) => {
    if (req.body) sanitizeObj(req.body);
    if (req.params) sanitizeObj(req.params);
    // Note: req.query is read-only in Express 5; query params are safe from NoSQL injection
    // because MongoDB shell operators in URL strings don't execute as objects.
    next();
});

const allowedOrigins = [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:3000',
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || origin === 'null') return callback(null, false);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS: Origin not allowed`), false);
    },
    credentials: true
}));

const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes' }
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many authentication attempts, please try again after 15 minutes' }
});

app.use(generalLimiter);

app.use('/user/login', authLimiter);
app.use('/user/register', authLimiter);
app.use('/user/forgot-password', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, message: 'Too many password reset attempts. Please try again later.' }
}));

app.use(express.json({
    limit: '10mb',
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Request logging middleware
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        if (req.path !== '/health') {
            logger.info(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
        }
    });
    next();
});

app.use('/user', userRouter);
app.use('/courses', courseRouter);
app.use('/instructor', instructorRouter);
app.use('/admin', adminRouter);
app.use('/comment', commentRouter);
app.use('/payment', paymentRouter);
app.use('/analytic', analyticRouter);
app.use('/quiz', quizRouter);
app.use('/doubts', doubtRouter);
app.use('/practice-sets', practiceSetRouter);
app.use('/certificate', certificateRouter);
app.use('/articles', articleRouter);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
    logger.error(`Unhandled Error: ${err.message}`);
    const statusCode = err.statusCode || err.status || 500;
    return res.status(statusCode).json({
        success: false,
        message: 'Internal server error'
    });
});

const initializeConnection = async () => {
    try {
        await main();
        logger.info("Database connected successfully");

        await createIndexes();

        const port = process.env.PORT || 5000;
        app.listen(port, () => {
            logger.info(`Server running on port ${port} [${process.env.NODE_ENV || 'development'}]`);
        });

    } catch (err) {
        logger.error("FATAL: Failed to connect to DB:", err);
        process.exit(1);
    }
};

initializeConnection();
